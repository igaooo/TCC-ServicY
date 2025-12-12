/**
 * FirebaseProvider - Provider React para Firebase
 * 
 * Este componente é responsável por:
 * 1. Inicializar o Firebase (App, Auth, Firestore) de forma centralizada
 * 2. Disponibilizar instâncias do Firebase para toda a aplicação via Context API
 * 3. Gerenciar estado de inicialização e retry logic para casos de erro
 * 4. Garantir que Firebase seja inicializado apenas uma vez
 * 
 * Características:
 * - Inicialização assíncrona com retry automático
 * - Suporte a React Native (persistência automática de Auth)
 * - Tratamento robusto de erros
 * - Lazy loading de Auth quando necessário
 * 
 * @see https://firebase.google.com/docs/web/setup
 * @see https://react.dev/reference/react/createContext
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, Auth } from 'firebase/auth';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import { FIREBASE_CONFIG } from './firebase-init';

/**
 * Tipo do Context do Firebase
 * 
 * Define a estrutura dos dados disponibilizados pelo Context
 */
interface FirebaseContextType {
  /** Instância do Firebase App (aplicação principal) */
  app: FirebaseApp | null;
  /** Instância do Firebase Auth (autenticação) */
  auth: Auth | null;
  /** Instância do Firestore (banco de dados) */
  db: Firestore | null;
  /** Flag que indica se Firebase foi completamente inicializado */
  isInitialized: boolean;
}

/**
 * Context do Firebase
 * 
 * Cria o contexto React que será usado para compartilhar instâncias do Firebase
 * entre componentes. Valores padrão são null/false até a inicialização.
 */
const FirebaseContext = createContext<FirebaseContextType>({
  app: null,
  auth: null,
  db: null,
  isInitialized: false,
});

/**
 * Hook para acessar o Context do Firebase
 * 
 * Permite que componentes filhos acessem as instâncias do Firebase
 * (app, auth, db) e o estado de inicialização.
 * 
 * @throws {Error} Se usado fora do FirebaseProvider
 * @returns Context do Firebase com app, auth, db e isInitialized
 * 
 * @example
 * const { auth, db, isInitialized } = useFirebaseContext();
 * if (isInitialized && auth) {
 *   // Usar auth e db com segurança
 * }
 */
export const useFirebaseContext = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebaseContext deve ser usado dentro de FirebaseProvider');
  }
  return context;
};

/**
 * Props do componente FirebaseProvider
 */
interface FirebaseProviderProps {
  /** Componentes filhos que terão acesso ao Firebase via Context */
  children: ReactNode;
}

/**
 * Componente Provider do Firebase
 * 
 * Envolve a aplicação e inicializa o Firebase de forma assíncrona.
 * Disponibiliza instâncias do Firebase para todos os componentes filhos
 * através do Context API.
 * 
 * Fluxo de inicialização:
 * 1. Aguarda delay inicial (permite que React Native se prepare)
 * 2. Inicializa Firebase App (ou obtém instância existente)
 * 3. Inicializa Firestore com configurações para React Native
 * 4. Inicializa Auth com persistência automática
 * 5. Atualiza estado e marca como inicializado
 * 
 * Em caso de erro, tenta novamente até MAX_RETRIES vezes.
 * 
 * @param children - Componentes filhos que terão acesso ao Firebase
 * 
 * @example
 * // No _layout.tsx:
 * <FirebaseProvider>
 *   <App />
 * </FirebaseProvider>
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  // Estados para armazenar instâncias do Firebase
  const [app, setApp] = useState<FirebaseApp | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);
  const [db, setDb] = useState<Firestore | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  /**
   * Effect que inicializa o Firebase quando o componente monta
   * 
   * Executa apenas uma vez (dependências vazias []) e gerencia
   * todo o processo de inicialização assíncrona.
   */
  useEffect(() => {
    // Flag para verificar se componente ainda está montado
    // Previne atualizações de estado após desmontagem
    let mounted = true;
    
    // Contador de tentativas de retry
    let retryCount = 0;
    
    // Número máximo de tentativas em caso de erro
    const MAX_RETRIES = 3;

    /**
     * Função que inicializa o Firebase
     * 
     * Esta função:
     * - Inicializa o Firebase App
     * - Inicializa o Firestore com suporte para React Native
     * - Inicializa o Auth com persistência automática
     * - Trata erros e implementa retry logic
     */
    const initializeFirebase = async () => {
      try {
        // Delay progressivo: aumenta a cada tentativa
        // Isso dá mais tempo para o sistema se preparar em retries
        const delay = 1000 + (retryCount * 500);
        await new Promise(resolve => setTimeout(resolve, delay));

        // PASSO 1: Inicializar Firebase App
        // Verifica se já existe uma instância do App
        // Firebase só permite uma instância por aplicação
        // Variável que armazenará a instância do Firebase App
        let appInstance: FirebaseApp;
        // Verifica se já existe alguma instância do Firebase App
        // getApps() retorna array com todas as instâncias existentes
        // Se length === 0, significa que é a primeira inicialização
        if (getApps().length === 0) {
          // Primeira inicialização: cria nova instância do Firebase App
          // initializeApp() cria e retorna a instância usando as credenciais
          appInstance = initializeApp(FIREBASE_CONFIG);
          console.log(' Firebase App inicializado');
        } else {
          // Já existe: obtém instância existente
          appInstance = getApp();
          console.log(' Firebase App já existente');
        }

        // Verifica se componente ainda está montado antes de continuar
        // Previne atualizações de estado se componente foi desmontado
        if (!mounted) return;

        // Aguarda um pouco mais para garantir que serviços do Firebase
        // foram registrados corretamente antes de inicializar Auth/Firestore
        // Isso previne erros de "service not available"
        await new Promise(resolve => setTimeout(resolve, 300));

        // PASSO 2: Inicializar Firestore (Banco de Dados)
        // Firestore precisa de configurações especiais para React Native
        let dbInstance: Firestore | null = null;
        try {
          // Tenta usar initializeFirestore primeiro (método recomendado)
          try {
            dbInstance = initializeFirestore(appInstance, {
              // Auto-detecta long polling: necessário para React Native
              // Long polling é uma técnica de conexão que funciona melhor
              // em ambientes móveis com conexões instáveis
              experimentalAutoDetectLongPolling: true,
            });
            console.log('Firestore inicializado com initializeFirestore');
          } catch (initError: any) {
            // Se já foi inicializado, obtém instância existente
            if (initError.message?.includes('already been initialized') || 
                initError.message?.includes('already initialized')) {
              dbInstance = getFirestore(appInstance);
              console.log(' Firestore obtido (já inicializado)');
            } else {
              // Fallback: tenta com getFirestore (pode não ter long polling)
              dbInstance = getFirestore(appInstance);
              console.log(' Firestore inicializado com getFirestore');
            }
          }
        } catch (error: any) {
          console.warn(' Erro ao inicializar Firestore:', error.message);
          
          // Retry logic: tenta novamente se ainda há tentativas disponíveis
          if (retryCount < MAX_RETRIES) {
            retryCount++;
            console.log(`Tentando novamente (tentativa ${retryCount}/${MAX_RETRIES})...`);
            // Agenda nova tentativa após 1 segundo
            setTimeout(() => initializeFirebase(), 1000);
            return; // Sai da função, não atualiza estados
          }
        }

        // PASSO 3: Inicializar Auth (Autenticação)
        // No React Native, a persistência de Auth é automática
        // (usuário permanece logado mesmo após fechar o app)
        let authInstance: Auth | null = null;
        try {
          // Tenta usar initializeAuth primeiro (método recomendado)
          try {
            authInstance = initializeAuth(appInstance);
            // No React Native, a persistência é automática via AsyncStorage
            // Não precisa configurar persistence manualmente
            console.log('Firebase Auth inicializado com initializeAuth');
          } catch (initError: any) {
            // Se já foi inicializado, obtém instância existente
            if (initError.message?.includes('already been initialized') ||
                initError.message?.includes('already initialized')) {
              authInstance = getAuth(appInstance);
              console.log('Firebase Auth obtido (já inicializado)');
            } else {
              // Fallback: usa getAuth (pode não ter persistência configurada)
              authInstance = getAuth(appInstance);
              console.log('Firebase Auth inicializado com getAuth');
            }
          }
        } catch (error: any) {
          console.warn('Erro ao inicializar Firebase Auth:', error.message);
          
          // Retry logic: só tenta novamente se Firestore também falhou
          // Se Firestore funcionou mas Auth falhou, continua sem retry
          // (Auth pode ser inicializado lazy depois)
          if (retryCount < MAX_RETRIES && !dbInstance) {
            retryCount++;
            console.log(`Tentando novamente (tentativa ${retryCount}/${MAX_RETRIES})...`);
            setTimeout(() => initializeFirebase(), 1000);
            return; // Sai da função, não atualiza estados
          }
        }

        // PASSO 4: Atualizar estados se componente ainda está montado
        if (mounted) {
          // Atualiza todas as instâncias no estado
          setApp(appInstance);
          setDb(dbInstance);
          setAuth(authInstance);
          
          // Considera inicializado apenas se AMBOS Firestore e Auth funcionaram
          // Isso garante que serviços essenciais estão disponíveis
          const fullyInitialized = dbInstance !== null && authInstance !== null;
          setIsInitialized(fullyInitialized);
          
          // Logs informativos
          if (fullyInitialized) {
            console.log(' Firebase inicializado com sucesso!');
            console.log(`Plataforma: ${Platform.OS}`);
          } else {
            // Avisa se algum serviço não foi inicializado
            console.warn('Firebase parcialmente inicializado');
            if (!dbInstance) console.warn('  - Firestore não disponível');
            if (!authInstance) console.warn('  - Auth não disponível');
          }
        }
      } catch (error: any) {
        // Tratamento de erros gerais (não capturados pelos try/catch internos)
        console.error('Erro ao inicializar Firebase:', error.message);
        console.error('Stack:', error.stack);
        
        // Retry logic para erros gerais
        if (mounted && retryCount < MAX_RETRIES) {
          retryCount++;
          console.log(`Tentando novamente após erro (tentativa ${retryCount}/${MAX_RETRIES})...`);
          // Delay maior para erros gerais (2 segundos)
          setTimeout(() => initializeFirebase(), 2000);
        } else if (mounted) {
          // Se esgotou tentativas, marca como não inicializado
          setIsInitialized(false);
        }
      }
    };

    // Inicia o processo de inicialização
    initializeFirebase();

    // Cleanup: marca componente como desmontado
    // Previne atualizações de estado após desmontagem
    return () => {
      mounted = false;
    };
  }, []); // Array vazio = executa apenas uma vez quando componente monta

  /**
   * Função para obter Auth de forma lazy (sob demanda)
   * 
   * Se Auth não foi inicializado durante o useEffect (por erro ou timing),
   * esta função tenta obtê-lo quando necessário.
   * 
   * Útil para casos onde:
   * - Auth falhou na inicialização mas app/db funcionaram
   * - Auth precisa ser acessado antes da inicialização completa
   * - Retry manual de inicialização de Auth
   * 
   * @returns Instância do Auth ou null se não disponível
   */
  const getAuthInstance = (): Auth | null => {
    // Se já temos auth no estado, retorna ele
    if (auth) return auth;
    
    // Se app não foi inicializado, não há como obter Auth
    if (!app) return null;
    
    try {
      // Tenta obter instância do Auth
      const authInstance = getAuth(app);
      
      // Se conseguiu obter e ainda não está no estado, atualiza
      if (authInstance && !auth) {
        setAuth(authInstance);
      }
      
      return authInstance;
    } catch {
      // Se falhar, retorna null (Auth não disponível)
      return null;
    }
  };

  /**
   * Renderiza o Provider do Context
   * 
   * Disponibiliza instâncias do Firebase para todos os componentes filhos
   * através do Context API. Usa getAuthInstance() como fallback para Auth.
   */
  return (
    <FirebaseContext.Provider
      value={{
        app,
        // Usa auth do estado ou tenta obter lazy
        // Isso garante que Auth esteja disponível mesmo se inicialização falhou
        auth: auth || getAuthInstance(),
        db,
        isInitialized,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

