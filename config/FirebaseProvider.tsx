import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { FIREBASE_CONFIG } from './firebase-init';

interface FirebaseContextType {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  isInitialized: boolean;
}

const FirebaseContext = createContext<FirebaseContextType>({
  app: null,
  auth: null,
  db: null,
  isInitialized: false,
});

export const useFirebaseContext = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebaseContext deve ser usado dentro de FirebaseProvider');
  }
  return context;
};

interface FirebaseProviderProps {
  children: ReactNode;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  const [app, setApp] = useState<FirebaseApp | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);
  const [db, setDb] = useState<Firestore | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // ⚠️ FIREBASE TEMPORARIAMENTE DESABILITADO
    // O Firebase Web SDK tem problemas conhecidos com Expo Router em desenvolvimento
    // Os serviços (Firestore e Auth) não estão disponíveis durante hot reload
    // 
    // SOLUÇÕES POSSÍVEIS:
    // 1. Usar Expo Dev Client (não funciona no Expo Go)
    // 2. Migrar para @react-native-firebase (requer build nativo)
    // 3. Usar Supabase ou outra alternativa
    // 4. Testar em produção (expo build)
    //
    // Por enquanto, o app funciona em modo teste com dados mock
    
    console.warn('⚠️ Firebase desabilitado temporariamente - Modo teste ativo');
    console.warn('⚠️ O app funcionará com dados mock');
    console.warn('⚠️ Para habilitar Firebase, use Expo Dev Client ou build de produção');
    
    setIsInitialized(false);
    
    // CÓDIGO COMENTADO - Descomente quando migrar para Expo Dev Client ou produção
    /*
    let mounted = true;

    const initializeFirebase = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));

        let appInstance: FirebaseApp;
        if (getApps().length === 0) {
          appInstance = initializeApp(FIREBASE_CONFIG);
          console.log('✅ Firebase App inicializado');
        } else {
          appInstance = getApp();
          console.log('✅ Firebase App já existente');
        }

        if (!mounted) return;

        let dbInstance: Firestore | null = null;
        try {
          dbInstance = getFirestore(appInstance);
          console.log('✅ Firestore inicializado');
        } catch (error: any) {
          console.warn('⚠️ Firestore não pôde ser inicializado:', error.message);
        }

        let authInstance: Auth | null = null;
        try {
          authInstance = getAuth(appInstance);
          console.log('✅ Firebase Auth inicializado');
        } catch (error: any) {
          console.warn('⚠️ Firebase Auth não pôde ser inicializado:', error.message);
        }

        if (mounted) {
          setApp(appInstance);
          setDb(dbInstance);
          setAuth(authInstance);
          setIsInitialized(true);
          console.log('🎉 Firebase inicializado com sucesso!');
        }
      } catch (error: any) {
        console.error('❌ Erro ao inicializar Firebase:', error.message);
        if (mounted) {
          setIsInitialized(false);
        }
      }
    };

    initializeFirebase();

    return () => {
      mounted = false;
    };
    */
  }, []);

  // Função para obter Auth de forma lazy (só quando necessário)
  const getAuthInstance = (): Auth | null => {
    if (auth) return auth;
    if (!app) return null;
    
    try {
      const authInstance = getAuth(app);
      if (authInstance && !auth) {
        setAuth(authInstance);
      }
      return authInstance;
    } catch {
      return null;
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        app,
        auth: auth || getAuthInstance(),
        db,
        isInitialized,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

