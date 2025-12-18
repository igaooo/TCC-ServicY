/**
 * Hooks Customizados para Firebase
 * 
 * Este arquivo contém hooks React que abstraem a lógica do Firebase,
 * fornecendo uma API simples e reutilizável para:
 * - Autenticação (login, registro, logout)
 * - Gerenciamento de Profissionais
 * - Gerenciamento de Usuários
 * - Solicitações de Contato
 * - Avaliações
 * 
 * Todos os hooks:
 * - Retornam objetos com formato { success: boolean, data?: any, error?: string }
 * - Gerenciam estados de loading automaticamente
 * - Tratam erros de forma consistente
 * - Previnem múltiplas execuções simultâneas quando necessário
 * 
 * @see https://firebase.google.com/docs
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  User
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { useFirebaseContext } from '../config/FirebaseProvider';

/**
 * Hook useAuth - Autenticação de Usuários
 * 
 * Gerencia autenticação de usuários com Firebase Auth:
 * - Login com email e senha
 * - Registro de novos usuários
 * - Logout
 * - Estado do usuário atual (logado/não logado)
 * - Listener automático de mudanças de autenticação
 * 
 * Características:
 * - Listener automático que detecta login/logout em tempo real
 * - Timeout de segurança para evitar loading infinito
 * - Estado de loading para indicar quando está verificando autenticação
 * 
 * @returns Objeto com:
 * - user: Usuário atual (null se não logado)
 * - loading: Se está verificando autenticação
 * - login: Função para fazer login
 * - register: Função para registrar novo usuário
 * - logout: Função para fazer logout
 * - isAuthenticated: Boolean indicando se usuário está logado
 * - isInitialized: Se Firebase foi inicializado
 * 
 * @example
 * const { user, loading, login, logout, isAuthenticated } = useAuth();
 * 
 * if (loading) return <Loading />;
 * if (!isAuthenticated) return <LoginScreen />;
 * return <HomeScreen />;
 */

export const useAuth = () => {
  // Obtém instância do Auth e estado de inicialização do Context
  const { auth, isInitialized } = useFirebaseContext();
  
  // Estado do usuário atual (null = não logado)
  const [user, setUser] = useState<User | null>(null);
  
  // Estado de loading (true enquanto verifica autenticação)
  const [loading, setLoading] = useState(true);

  /**
   * Effect que configura listener de mudanças de autenticação
   * 
   * O listener detecta automaticamente quando:
   * - Usuário faz login
   * - Usuário faz logout
   * - Token expira
   * - Sessão é restaurada (app reaberto)
   */
  useEffect(() => {
    // Se Firebase não foi inicializado, não configura listener
    if (!isInitialized || !auth) {
      console.warn('Firebase Auth não está inicializado ainda');
      setLoading(false);
      return;
    }

    console.log('useAuth: Configurando listener de autenticação...');
    
    // Timeout de segurança: para loading após 10 segundos
    // Previne loading infinito se listener nunca disparar
    const timeoutId = setTimeout(() => {
      console.warn(' useAuth: Timeout - parando loading após 10 segundos');
      setLoading(false);
    }, 10000);
    
    // Flag para prevenir atualizações após desmontagem
    let isUnsubscribed = false;
    
    // Configura listener de mudanças de autenticação
    // Dispara sempre que estado de autenticação muda
    const unsubscribe = onAuthStateChanged(
      auth,
      // Callback de sucesso: usuário logou ou deslogou
      (user) => {
        // Se componente foi desmontado, não atualiza estado
        if (isUnsubscribed) return;
        
        console.log('useAuth: Estado de autenticação mudou:', user ? 'Usuário logado' : 'Usuário não logado');
        setUser(user); // Atualiza usuário (null se deslogou)
        setLoading(false); // Para loading
        clearTimeout(timeoutId); // Cancela timeout
      },
      // Callback de erro: erro ao verificar autenticação
      (error) => {
        if (isUnsubscribed) return;
        
        console.error(' Erro no listener de autenticação:', error);
        setLoading(false); // Para loading mesmo em caso de erro
        clearTimeout(timeoutId);
      }
    );

    // Cleanup: remove listener quando componente desmonta
    return () => {
      isUnsubscribed = true; // Marca como desinscrito
      clearTimeout(timeoutId); // Cancela timeout
      unsubscribe(); // Remove listener
    };
  }, [auth, isInitialized]); // Re-executa se auth ou isInitialized mudarem

  /**
   * Função para fazer login com email e senha
   * 
   * @param email - Email do usuário
   * @param password - Senha do usuário
   * @returns { success: boolean, user?: User, error?: string }
   * 
   * @example
   * const result = await login('user@example.com', 'password123');
   * if (result.success) {
   *   // Login bem-sucedido, result.user contém dados do usuário
   * }
   */
  const login = async (email: string, password: string) => {
    if (!auth) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      // Autentica usuário com Firebase Auth
      const result = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: result.user };
    } catch (error: any) {
      // Retorna erro amigável (ex: "auth/user-not-found", "auth/wrong-password")
      return { success: false, error: error.message || 'Erro ao fazer login' };
    }
  };

  /**
   * Função para registrar novo usuário
   * 
   * Cria conta no Firebase Auth e opcionalmente atualiza o nome de exibição.
   * 
   * @param email - Email do novo usuário
   * @param password - Senha do novo usuário (mínimo 6 caracteres)
   * @param displayName - Nome de exibição (opcional)
   * @returns { success: boolean, user?: User, error?: string }
   * 
   * @example
   * const result = await register('new@example.com', 'password123', 'João Silva');
   * if (result.success) {
   *   // Conta criada, result.user contém dados do novo usuário
   * }
   */
  const register = async (email: string, password: string, displayName?: string) => {
    if (!auth) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      // Cria conta no Firebase Auth
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Se displayName foi fornecido, atualiza perfil do usuário
      if (displayName && result.user) {
        await updateProfile(result.user, { displayName });
      }
      
      return { success: true, user: result.user };
    } catch (error: any) {
      // Retorna erro amigável (ex: "auth/email-already-in-use", "auth/weak-password")
      return { success: false, error: error.message || 'Erro ao criar conta' };
    }
  };

  /**
   * Função para fazer logout
   * 
   * Desautentica o usuário atual e limpa a sessão.
   * 
   * @returns { success: boolean, error?: string }
   * 
   * @example
   * const result = await logout();
   * if (result.success) {
   *   // Logout bem-sucedido, usuário foi deslogado
   * }
   */
  const logout = async () => {
    if (!auth) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      // Desautentica usuário
      await signOut(auth);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao fazer logout' };
    }
  };

  return {
    user,                    // Usuário atual (null se não logado)
    loading,                 // Se está verificando autenticação
    login,                   // Função para fazer login
    register,                // Função para registrar novo usuário
    logout,                  // Função para fazer logout
    isAuthenticated: !!user, // Boolean: true se usuário está logado
    isInitialized           // Se Firebase foi inicializado
  };
};

/**
 * Hook useProfissionais - Gerenciamento de Profissionais
 * 
 * Gerencia operações CRUD (Create, Read, Update) para profissionais de serviço:
 * - Buscar profissionais (com filtros opcionais)
 * - Adicionar novo profissional
 * - Atualizar profissional existente
 * - Buscar cidades disponíveis
 * - Verificar se usuário é profissional
 * 
 * Características:
 * - Previne múltiplas buscas simultâneas
 * - Tratamento robusto de erros (não trava UI)
 * - Fallback se índice do Firestore não existir
 * - Ordenação por avaliação (melhores primeiro)
 * 
 * @returns Objeto com:
 * - profissionais: Lista de profissionais (estado local)
 * - loading: Se está carregando dados
 * - buscarProfissionais: Busca profissionais com filtros
 * - buscarCidadesDisponiveis: Lista todas as cidades
 * - adicionarProfissional: Adiciona novo profissional
 * - atualizarProfissional: Atualiza profissional existente
 * - verificarSeEhProfissional: Verifica se userId é profissional
 * 
 * @example
 * const { profissionais, loading, buscarProfissionais } = useProfissionais();
 * 
 * useEffect(() => {
 *   buscarProfissionais('Eletricista', 10);
 * }, []);
 */
export const useProfissionais = () => {
  // Obtém instância do Firestore do Context
  const { db } = useFirebaseContext();
  
  // Estado local com lista de profissionais
  const [profissionais, setProfissionais] = useState<any[]>([]);
  
  // Estado de loading
  const [loading, setLoading] = useState(false);
  
  // Ref para prevenir múltiplas buscas simultâneas
  const buscandoRef = useRef(false);

  /**
   * Busca profissionais no Firestore
   * 
   * Busca profissionais com filtros opcionais:
   * - Por categoria (ex: 'Eletricista', 'Encanador')
   * - Com limite de resultados
   * - Ordenados por avaliação (melhores primeiro)
   * 
   * Estratégia de fallback:
   * - Tenta usar orderBy primeiro (requer índice no Firestore)
   * - Se falhar (índice não existe), busca sem orderBy
   * - Isso permite funcionar mesmo sem configurar índices
   * 
   * @param categoria - Categoria para filtrar (opcional)
   * @param limite - Número máximo de resultados (opcional)
   * @returns { success: boolean, data: any[], error?: string }
   * 
   * @example
   * const result = await buscarProfissionais('Eletricista', 10);
   * // Retorna top 10 eletricistas ordenados por avaliação
   */
  /**
   * Busca profissionais por distância (raio em km)
   * 
   * @param coordenadasUsuario - Coordenadas do usuário
   * @param raioKm - Raio de busca em quilômetros
   * @param categoria - Categoria opcional para filtrar
   * @returns { success: boolean, data?: any[], error?: string }
   */
  const buscarProfissionaisPorDistancia = useCallback(async (
    coordenadasUsuario: { latitude: number; longitude: number },
    raioKm: number = 10,
    categoria?: string
  ) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Busca todos os profissionais (ou filtrados por categoria)
      let q;
      if (categoria) {
        q = query(
          collection(db, 'profissionais'),
          where('categoria', '==', categoria.toLowerCase()),
          where('disponivel', '==', true)
        );
      } else {
        q = query(
          collection(db, 'profissionais'),
          where('disponivel', '==', true)
        );
      }

      const querySnapshot = await getDocs(q);
      const profissionais: any[] = [];

      // Filtra por distância
      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        
        // Verifica se tem coordenadas
        if (data.latitude && data.longitude) {
          const distancia = calcularDistancia(
            coordenadasUsuario,
            { latitude: data.latitude, longitude: data.longitude }
          );

          if (distancia <= raioKm) {
            profissionais.push({
              id: doc.id,
              ...data,
              distancia: Math.round(distancia * 10) / 10, // Arredonda para 1 casa decimal
              criadoEm: data.criadoEm?.toDate ? data.criadoEm.toDate() : new Date(),
              atualizadoEm: data.atualizadoEm?.toDate ? data.atualizadoEm.toDate() : new Date(),
            });
          }
        }
      });

      // Ordena por distância (mais próximo primeiro)
      profissionais.sort((a, b) => a.distancia - b.distancia);

      return { success: true, data: profissionais };
    } catch (error: any) {
      console.error('Erro ao buscar profissionais por distância:', error);
      return { success: false, error: error.message || 'Erro ao buscar profissionais' };
    } finally {
      setLoading(false);
    }
  }, [db]);

  /**
   * Calcula distância entre dois pontos (função auxiliar)
   */
  const calcularDistancia = (
    ponto1: { latitude: number; longitude: number },
    ponto2: { latitude: number; longitude: number }
  ): number => {
    const R = 6371; // Raio da Terra em km
    const dLat = (ponto2.latitude - ponto1.latitude) * Math.PI / 180;
    const dLon = (ponto2.longitude - ponto1.longitude) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(ponto1.latitude * Math.PI / 180) *
      Math.cos(ponto2.latitude * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const buscarProfissionais = useCallback(async (categoria?: string, limite?: number) => {
    // Previne múltiplas execuções simultâneas
    // Se já está buscando, retorna lista vazia sem fazer nova busca
    if (buscandoRef.current) {
      return { success: true, data: [] };
    }

    if (!db) {
      setLoading(false);
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    // Marca como buscando e inicia loading
    buscandoRef.current = true;
    setLoading(true);
    
    try {
      let q;
      
      // TENTATIVA 1: Query com orderBy (requer índice no Firestore)
      // Tenta ordenar por avaliação (melhores primeiro) coleções no banco de dados
      try { 
        q = query(
          collection(db, 'profissionais'),
          orderBy('avaliacao', 'desc') // Ordena por avaliação decrescente
        );
        
        // Adiciona filtro de categoria se fornecido
        if (categoria) {
          q = query(q, where('categoria', '==', categoria));
        }
        
        // Adiciona limite se fornecido
        if (limite) {
          q = query(q, limit(limite));
        }
      } catch {
        // FALLBACK: Se orderBy falhar (índice não existe), busca sem orderBy
        // Isso permite funcionar mesmo sem configurar índices no Firestore
        q = query(collection(db, 'profissionais'));
        
        // Ainda aplica filtros mesmo sem orderBy
        if (categoria) {
          q = query(q, where('categoria', '==', categoria));
        }
        
        if (limite) {
          q = query(q, limit(limite));
        }
      }

      // Executa query e transforma documentos em objetos JavaScript
      const querySnapshot = await getDocs(q);
      const dados = querySnapshot.docs.map(doc => ({
        id: doc.id,        // ID do documento
        ...doc.data()      // Dados do documento
      }));
      
      // Atualiza estado local
      setProfissionais(dados);
      
      // Retorna sucesso mesmo se lista estiver vazia
      // (lista vazia não é erro, apenas não há profissionais)
      return { success: true, data: dados };
    } catch (error: any) {
      // Em caso de erro, define lista vazia e retorna sucesso
      // Isso previne que a UI trave esperando dados que nunca virão
      setProfissionais([]);
      return { success: true, data: [], error: error.message || 'Erro ao buscar profissionais' };
    } finally {
      // Sempre limpa flag e para loading, mesmo em caso de erro
      buscandoRef.current = false;
      setLoading(false);
    }
  }, [db]);

  /**
   * Adiciona novo profissional ao Firestore
   * 
   * @param dados - Objeto com dados do profissional (nome, categoria, cidade, etc.)
   * @returns { success: boolean, id?: string, error?: string }
   * 
   * @example
   * const result = await adicionarProfissional({
   *   nome: 'João Silva',
   *   categoria: 'Eletricista',
   *   cidade: 'São Paulo'
   * });
   */
  const adicionarProfissional = async (dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      // Adiciona documento na coleção 'profissionais'
      // Firestore gera ID automaticamente
      const docRef = await addDoc(collection(db, 'profissionais'), dados);
      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao adicionar profissional' };
    }
  };

  /**
   * Atualiza profissional existente no Firestore
   * 
   * @param id - ID do profissional a ser atualizado
   * @param dados - Objeto com dados a serem atualizados (apenas campos alterados)
   * @returns { success: boolean, error?: string }
   * 
   * @example
   * const result = await atualizarProfissional('prof123', {
   *   avaliacao: 4.5,
   *   numeroAvaliacoes: 10
   * });
   */
  const atualizarProfissional = async (id: string, dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      console.log('Atualizando profissional:', { id, dados });
      // Atualiza apenas os campos fornecidos (merge parcial)
      await updateDoc(doc(db, 'profissionais', id), dados);
      console.log('✅ Profissional atualizado com sucesso:', id);
      return { success: true };
    } catch (error: any) {
      console.error('❌ Erro ao atualizar profissional:', error);
      return { success: false, error: error.message || 'Erro ao atualizar profissional' };
    }
  };

  /**
   * Busca todas as cidades onde há profissionais cadastrados
   * 
   * Útil para preencher dropdowns de filtro por cidade.
   * 
   * @returns { success: boolean, data?: string[], error?: string }
   * 
   * @example
   * const result = await buscarCidadesDisponiveis();
   * // result.data = ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', ...]
   */
  const buscarCidadesDisponiveis = async () => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      // Busca todos os profissionais
      const querySnapshot = await getDocs(collection(db, 'profissionais'));
      
      // Usa Set para evitar cidades duplicadas
      const cidades = new Set<string>();
      
      // Extrai cidades únicas de todos os profissionais
      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        // Ignora cidades vazias ou apenas espaços
        if (data.cidade && data.cidade.trim() !== '') {
          cidades.add(data.cidade.trim()); // trim remove espaços extras
        }
      });
      
      // Converte Set para Array e ordena alfabeticamente
      const cidadesArray = Array.from(cidades).sort();
      return { success: true, data: cidadesArray };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao buscar cidades' };
    }
  };

  /**
   * Verifica se um userId é um profissional cadastrado
   * 
   * Útil para determinar se usuário pode acessar funcionalidades de profissional.
   * 
   * @param userId - ID do usuário do Firebase Auth
   * @returns { success: boolean, isProfessional: boolean, profissional?: any, error?: string }
   * 
   * @example
   * const result = await verificarSeEhProfissional(user.uid);
   * if (result.isProfessional) {
   *   // Usuário é profissional, mostrar opções de profissional
   * }
   */
  const verificarSeEhProfissional = useCallback(async (userId: string) => {
    if (!db || !userId) {
      return { success: false, isProfessional: false };
    }

    try {
      // Busca profissional com userId correspondente
      // limit(1) porque só precisa saber se existe (não precisa de todos)
      const q = query(
        collection(db, 'profissionais'),
        where('userId', '==', userId),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      const isProfessional = !querySnapshot.empty; // true se encontrou algum
      
      // Se é profissional, retorna também os dados do profissional
      const profissional = isProfessional 
        ? { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } 
        : null;
      
      return { success: true, isProfessional, profissional };
    } catch (error: any) {
      return { success: false, isProfessional: false, error: error.message };
    }
  }, [db]);

  return {
    profissionais,
    loading,
    buscarProfissionais,
    buscarProfissionaisPorDistancia,
    buscarCidadesDisponiveis,
    adicionarProfissional,
    atualizarProfissional,
    verificarSeEhProfissional
  };
};

/**
 * Hook useUsuarios - Gerenciamento de Perfis de Usuários
 * 
 * Gerencia operações CRUD para perfis de usuários (clientes):
 * - Criar perfil de usuário
 * - Buscar perfil de usuário
 * - Atualizar perfil de usuário
 * - Excluir perfil de usuário
 * 
 * Características:
 * - Previne múltiplas buscas simultâneas para o mesmo usuário
 * - Garante que cidade e estado sempre existam (mesmo que vazios)
 * - Tratamento específico de erros de permissão
 * - Cria documento se não existir ao atualizar
 * 
 * @returns Objeto com:
 * - loading: Se está carregando/salvando
 * - criarPerfilUsuario: Cria novo perfil
 * - buscarPerfilUsuario: Busca perfil existente
 * - atualizarPerfilUsuario: Atualiza perfil (cria se não existir)
 * - excluirPerfilUsuario: Exclui perfil
 * 
 * @example
 * const { buscarPerfilUsuario, atualizarPerfilUsuario } = useUsuarios();
 * 
 * const perfil = await buscarPerfilUsuario(user.uid);
 * if (perfil.success) {
 *   console.log(perfil.data);
 * }
 */
export const useUsuarios = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  /**
   * Cria novo perfil de usuário no Firestore
   * 
   * Usa userId como ID do documento (um usuário = um documento).
   * 
   * @param userId - ID do usuário do Firebase Auth
   * @param dadosUsuario - Dados do perfil (nome, email, cidade, estado, etc.)
   * @returns { success: boolean, error?: string }
   * 
   * @example
   * await criarPerfilUsuario(user.uid, {
   *   nome: 'João Silva',
   *   email: 'joao@example.com',
   *   cidade: 'São Paulo'
   * });
   */
  //Função que salva o perfil de registro do usuário no Firestore
  const criarPerfilUsuario = useCallback(async (userId: string, dadosUsuario: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      // setDoc cria documento com ID específico (userId)
      // Se documento já existe, sobrescreve (use updateDoc para atualizar)
      await setDoc(doc(db, 'usuarios', userId), {
        ...dadosUsuario,
        criadoEm: new Date() // Timestamp de criação
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao criar perfil' };
    } finally {
      setLoading(false);
    }
  }, [db]);

  // Ref para prevenir múltiplas buscas simultâneas do mesmo usuário
  const buscandoPerfilRef = useRef<string | null>(null);
  
  /**
   * Busca perfil de usuário no Firestore
   * 
   * Previne múltiplas buscas simultâneas para o mesmo userId.
   * 
   * @param userId - ID do usuário do Firebase Auth
   * @returns { success: boolean, data?: any, error?: string }
   * 
   * @example
   * const result = await buscarPerfilUsuario(user.uid);
   * if (result.success) {
   *   console.log(result.data); // { id, nome, email, cidade, ... }
   * }
   */
  const buscarPerfilUsuario = useCallback(async (userId: string) => {
    // Previne múltiplas execuções simultâneas para o mesmo usuário
    // Se já está buscando este userId, retorna erro
    if (buscandoPerfilRef.current === userId) {
      return { success: false, error: 'Busca já em andamento' };
    }

    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    if (!userId) {
      return { success: false, error: 'ID do usuário não fornecido' };
    }
    
    // Marca como buscando este userId
    buscandoPerfilRef.current = userId;
    setLoading(true);
    
    try {
      // Busca documento específico por ID
      const docRef = doc(db, 'usuarios', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        // Documento existe: retorna dados com ID
        const data = docSnap.data();
        return { success: true, data: { id: docSnap.id, ...data } };
      }
      
      // Documento não existe
      return { success: false, error: 'Perfil não encontrado' };
    } catch (error: any) {
      // Tratamento específico para erros de permissão
      // Isso ajuda a identificar problemas nas regras do Firestore
      if (error.code === 'permission-denied' || error.message?.includes('permission')) {
        return { success: false, error: 'Permissão negada. Verifique as regras do Firestore.' };
      }
      
      return { success: false, error: error.message || 'Erro ao buscar perfil' };
    } finally {
      // Sempre limpa flag e para loading
      buscandoPerfilRef.current = null;
      setLoading(false);
    }
  }, [db]);

  /**
   * Atualiza perfil de usuário (ou cria se não existir)
   * 
   * Esta função é "upsert" (update or insert):
   * - Se perfil existe: atualiza apenas campos fornecidos
   * - Se perfil não existe: cria novo perfil
   * 
   * Garante que cidade e estado sempre existam (mesmo que vazios),
   * o que é útil para queries e filtros.
   * 
   * @param userId - ID do usuário do Firebase Auth
   * @param dados - Dados a serem atualizados/criados
   * @returns { success: boolean, error?: string }
   * 
   * @example
   * await atualizarPerfilUsuario(user.uid, {
   *   nome: 'João Silva',
   *   cidade: 'São Paulo',
   *   estado: 'SP'
   * });
   */
  const atualizarPerfilUsuario = useCallback(async (userId: string, dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      // Verifica se documento existe antes de decidir update ou create
      const docRef = doc(db, 'usuarios', userId);
      const docSnap = await getDoc(docRef);
      
      // Prepara dados para salvar
      const dadosParaSalvar: any = {
        ...dados,
        atualizadoEm: new Date() // Timestamp de atualização
      };
      
      // Garante que cidade e estado sempre existam (mesmo que vazios)
      // Isso é importante para queries que filtram por cidade/estado
      if (!('cidade' in dadosParaSalvar)) {
        dadosParaSalvar.cidade = '';
      }
      if (!('estado' in dadosParaSalvar)) {
        dadosParaSalvar.estado = '';
      }
      
      // Debug: logs para desenvolvimento
      console.log('Salvando no Firestore:', {
        userId,
        dadosParaSalvar,
        documentoExiste: docSnap.exists()
      });
      
      if (docSnap.exists()) {
        // Documento existe: atualiza apenas campos fornecidos (merge parcial)
        await updateDoc(docRef, dadosParaSalvar);
        console.log('Documento atualizado com sucesso');
      } else {
        // Documento não existe: cria novo documento
        await setDoc(docRef, {
          ...dadosParaSalvar,
          criadoEm: new Date() // Adiciona timestamp de criação
        });
        console.log('Documento criado com sucesso');
      }
      
      // Verificação pós-salvamento (debug)
      // Confirma que dados foram salvos corretamente
      const docVerificacao = await getDoc(docRef);
      if (docVerificacao.exists()) {
        const dadosSalvos = docVerificacao.data();
        console.log('Dados salvos verificados:', {
          cidade: dadosSalvos.cidade,
          estado: dadosSalvos.estado
        });
      }
      
      return { success: true };
    } catch (error: any) {
      console.error('Erro ao atualizar perfil:', error);
      return { success: false, error: error.message || 'Erro ao atualizar perfil' };
    } finally {
      setLoading(false);
    }
  }, [db]);

  /**
   * Exclui perfil de usuário do Firestore
   * 
   * ATENÇÃO: Esta operação é irreversível!
   * 
   * @param userId - ID do usuário do Firebase Auth
   * @returns { success: boolean, error?: string }
   * 
   * @example
   * const result = await excluirPerfilUsuario(user.uid);
   * if (result.success) {
   *   // Perfil excluído com sucesso
   * }
   */
  const excluirPerfilUsuario = useCallback(async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      // Exclui documento do Firestore
      // Nota: Isso não exclui a conta do Firebase Auth, apenas o perfil
      await deleteDoc(doc(db, 'usuarios', userId));
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao excluir perfil' };
    } finally {
      setLoading(false);
    }
  }, [db]);

  return {
    loading,
    criarPerfilUsuario,
    buscarPerfilUsuario,
    atualizarPerfilUsuario,
    excluirPerfilUsuario
  };
};

/**
 * Hook useSolicitacoes - Gerenciamento de Solicitações de Contato
 * 
 * Gerencia solicitações de contato entre clientes e profissionais:
 * - Criar nova solicitação
 * - Buscar solicitações de um usuário (cliente)
 * - Buscar solicitações de um profissional
 * - Atualizar status da solicitação (pendente/aprovada/rejeitada)
 * 
 * Características:
 * - Ordenação manual por data (evita necessidade de índices)
 * - Filtro opcional por status (apenas pendentes)
 * - Status padrão: 'pendente'
 * 
 * @returns Objeto com:
 * - loading: Se está carregando/salvando
 * - criarSolicitacao: Cria nova solicitação
 * - buscarSolicitacoesUsuario: Busca solicitações de um cliente
 * - buscarSolicitacoesProfissional: Busca solicitações de um profissional
 * - atualizarStatusSolicitacao: Atualiza status (aprovada/rejeitada)
 * 
 * @example
 * const { criarSolicitacao, buscarSolicitacoesUsuario } = useSolicitacoes();
 * 
 * // Cliente cria solicitação
 * await criarSolicitacao({
 *   usuarioId: user.uid,
 *   profissionalId: 'prof123',
 *   mensagem: 'Preciso de um eletricista'
 * });
 * 
 * // Busca solicitações do cliente
 * const result = await buscarSolicitacoesUsuario(user.uid);
 */
export const useSolicitacoes = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  /**
   * Cria nova solicitação de contato
   * 
   * Quando cliente solicita contato com profissional, cria documento
   * na coleção 'solicitacoes' com status 'pendente'.
   * 
   * @param dadosSolicitacao - Dados da solicitação (usuarioId, profissionalId, mensagem, etc.)
   * @returns { success: boolean, id?: string, error?: string }
   * 
   * @example
   * await criarSolicitacao({
   *   usuarioId: user.uid,
   *   profissionalId: 'prof123',
   *   mensagem: 'Preciso de ajuda com instalação elétrica',
   *   servico: 'Instalação'
   * });
   */
  const criarSolicitacao = async (dadosSolicitacao: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Prepara dados com status padrão e timestamp
      const dadosParaSalvar = {
        ...dadosSolicitacao,
        status: 'pendente', // Status inicial: aguardando aprovação do profissional
        criadoEm: new Date()
      };
      console.log('Salvando solicitação no Firebase:', dadosParaSalvar);
      
      // Adiciona documento na coleção 'solicitacoes'
      // Firestore gera ID automaticamente
      const docRef = await addDoc(collection(db, 'solicitacoes'), dadosParaSalvar);
      console.log('Solicitação criada com sucesso! ID:', docRef.id, 'ProfissionalId:', dadosSolicitacao.profissionalId);
      return { success: true, id: docRef.id };
    } catch (error: any) {
      console.error('Erro ao criar solicitação:', error);
      return { success: false, error: error.message || 'Erro ao criar solicitação' };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Busca todas as solicitações de um usuário (cliente)
   * 
   * Retorna solicitações ordenadas por data (mais recente primeiro).
   * Ordenação é feita manualmente para evitar necessidade de índices no Firestore.
   * 
   * @param userId - ID do usuário (cliente)
   * @returns { success: boolean, data?: any[], error?: string }
   * 
   * @example
   * const result = await buscarSolicitacoesUsuario(user.uid);
   * // result.data = [solicitacao1, solicitacao2, ...] ordenadas por data
   */
  const buscarSolicitacoesUsuario = async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    if (!userId) {
      return { success: false, error: 'ID do usuário não fornecido' };
    }

    try {
      // Busca sem orderBy para evitar necessidade de índice composto
      // Filtra apenas por usuarioId
      const q = query(
        collection(db, 'solicitacoes'), 
        where('usuarioId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      
      // Transforma documentos em objetos JavaScript
      const dados = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Ordena manualmente por data de criação (mais recente primeiro)
      // Isso evita necessidade de criar índice composto no Firestore
      dados.sort((a: any, b: any) => {
        // Converte Timestamp do Firestore para Date, ou usa Date diretamente
        const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
        const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
        // Ordena descendente (mais recente primeiro)
        return dataB.getTime() - dataA.getTime();
      });
      
      console.log('Solicitações do usuário encontradas:', dados.length);
      return { success: true, data: dados };
    } catch (error: any) {
      console.error('Erro ao buscar solicitações do usuário:', error);
      return { success: false, error: error.message || 'Erro ao buscar solicitações' };
    }
  };

  /**
   * Busca solicitações de um profissional
   * 
   * Retorna solicitações ordenadas por data (mais recente primeiro).
   * Pode filtrar apenas pendentes ou retornar todas.
   * 
   * @param profissionalId - ID do profissional
   * @param apenasPendentes - Se true, retorna apenas solicitações pendentes (padrão: true)
   * @returns { success: boolean, data?: any[], error?: string }
   * 
   * @example
   * // Apenas pendentes
   * const pendentes = await buscarSolicitacoesProfissional('prof123', true);
   * 
   * // Todas as solicitações
   * const todas = await buscarSolicitacoesProfissional('prof123', false);
   */
  const buscarSolicitacoesProfissional = async (profissionalId: string, apenasPendentes: boolean = true) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    if (!profissionalId) {
      return { success: false, error: 'ID do profissional não fornecido' };
    }

    try {
      let q;
      
      if (apenasPendentes) {
        // Busca apenas pendentes - sem orderBy para evitar necessidade de índice
        // Filtra por profissionalId E status 'pendente'
        q = query(
          collection(db, 'solicitacoes'), 
          where('profissionalId', '==', profissionalId),
          where('status', '==', 'pendente')
        );
      } else {
        // Busca todas as solicitações do profissional (qualquer status)
        // Sem orderBy para evitar necessidade de índice
        q = query(
          collection(db, 'solicitacoes'), 
          where('profissionalId', '==', profissionalId)
        );
      }
      
      const querySnapshot = await getDocs(q);
      const dados = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Ordena manualmente por data (mais recente primeiro)
      dados.sort((a: any, b: any) => {
        const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
        const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
        return dataB.getTime() - dataA.getTime();
      });
      
      return { success: true, data: dados };
    } catch (error: any) {
      console.error('Erro ao buscar solicitações do profissional:', error);
      return { success: false, error: error.message || 'Erro ao buscar solicitações' };
    }
  };

  /**
   * Atualiza status de uma solicitação
   * 
   * Usado pelo profissional para aprovar ou rejeitar solicitações.
   * 
   * @param solicitacaoId - ID da solicitação
   * @param status - Novo status ('pendente', 'aprovada', 'rejeitada', 'concluida')
   * @returns { success: boolean, error?: string }
   * 
   * @example
   * // Aprovar solicitação
   * await atualizarStatusSolicitacao('solic123', 'aprovada');
   * 
   * // Rejeitar solicitação
   * await atualizarStatusSolicitacao('solic123', 'rejeitada');
   */
  const atualizarStatusSolicitacao = async (solicitacaoId: string, status: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Atualiza apenas o campo status e timestamp
      await updateDoc(doc(db, 'solicitacoes', solicitacaoId), { 
        status,
        atualizadoEm: new Date()
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao atualizar status' };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    criarSolicitacao,
    buscarSolicitacoesUsuario,
    buscarSolicitacoesProfissional,
    atualizarStatusSolicitacao
  };
};

/**
 * Hook useAvaliacoes - Gerenciamento de Avaliações
 * 
 * Gerencia avaliações de profissionais pelos clientes:
 * - Criar avaliação (com nota, comentário e categorias opcionais)
 * - Buscar avaliações de um profissional
 * - Atualização automática da média de avaliações do profissional
 * 
 * Características:
 * - Calcula média automática quando há categorias (qualidade, preço, etc.)
 * - Atualiza média do profissional automaticamente após criar avaliação
 * - Ordenação manual por data (evita necessidade de índices)
 * - Não falha criação de avaliação se atualizar média falhar
 * 
 * @returns Objeto com:
 * - loading: Se está carregando/salvando
 * - criarAvaliacao: Cria nova avaliação
 * - buscarAvaliacoesProfissional: Busca avaliações de um profissional
 * 
 * @example
 * const { criarAvaliacao, buscarAvaliacoesProfissional } = useAvaliacoes();
 * 
 * // Criar avaliação simples
 * await criarAvaliacao('prof123', user.uid, 5, 'Excelente serviço!');
 * 
 * // Criar avaliação com categorias
 * await criarAvaliacao('prof123', user.uid, 0, 'Ótimo!', {
 *   qualidade: 5,
 *   preco: 4,
 *   pontualidade: 5
 * });
 */
export const useAvaliacoes = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  /**
   * Cria nova avaliação de profissional
   * 
   * Salva avaliação e automaticamente atualiza a média de avaliações
   * do profissional. Se houver categorias, calcula média delas.
   * 
   * @param profissionalId - ID do profissional avaliado
   * @param usuarioId - ID do usuário que está avaliando
   * @param nota - Nota geral (0-5) ou ignorada se categorias fornecidas
   * @param comentario - Comentário textual (opcional)
   * @param categorias - Objeto com notas por categoria (opcional)
   *                     Ex: { qualidade: 5, preco: 4, pontualidade: 5 }
   * @returns { success: boolean, id?: string, error?: string }
   * 
   * @example
   * // Avaliação simples
   * await criarAvaliacao('prof123', user.uid, 5, 'Excelente!');
   * 
   * // Avaliação com categorias (média calculada automaticamente)
   * await criarAvaliacao('prof123', user.uid, 0, 'Ótimo!', {
   *   qualidade: 5,
   *   preco: 4,
   *   pontualidade: 5
   * });
   */
  const criarAvaliacao = async (profissionalId: string, usuarioId: string, nota: number, comentario?: string, categorias?: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Prepara dados da avaliação
      const avaliacaoData: any = {
        profissionalId,
        usuarioId,
        nota, // Nota geral (será sobrescrita se houver categorias)
        criadoEm: new Date()
      };

      // Adiciona comentário se fornecido
      if (comentario) {
        avaliacaoData.comentario = comentario;
      }

      // Se houver categorias (qualidade, preço, pontualidade, etc)
      if (categorias) {
        avaliacaoData.categorias = categorias;
        
        // Calcula média das categorias como nota geral
        // Filtra apenas valores numéricos e calcula média
        const valores = Object.values(categorias).filter((v): v is number => typeof v === 'number');
        avaliacaoData.nota = valores.reduce((acc, val) => acc + val, 0) / valores.length;
      }

      // Salva avaliação na coleção 'avaliacoes'
      const docRef = await addDoc(collection(db, 'avaliacoes'), avaliacaoData);

      // Atualiza média de avaliações do profissional automaticamente
      try {
        // Busca todas as avaliações do profissional
        const avaliacoesQuery = query(
          collection(db, 'avaliacoes'),
          where('profissionalId', '==', profissionalId)
        );
        const avaliacoesSnapshot = await getDocs(avaliacoesQuery);
        
        // Extrai todas as notas
        const todasAvaliacoes = avaliacoesSnapshot.docs.map(doc => doc.data().nota || 0);
        
        // Calcula média aritmética
        const mediaAvaliacao = todasAvaliacoes.reduce((acc, nota) => acc + nota, 0) / todasAvaliacoes.length;

        // Atualiza documento do profissional com nova média
        const profissionalRef = doc(db, 'profissionais', profissionalId);
        await updateDoc(profissionalRef, {
          avaliacao: mediaAvaliacao,              // Média atualizada
          numeroAvaliacoes: todasAvaliacoes.length, // Total de avaliações
          atualizadoEm: new Date()
        });
      } catch (error) {
        // Se atualizar média falhar, não falha a criação da avaliação
        // A avaliação já foi salva, apenas a média não foi atualizada
        // (pode ser atualizada depois manualmente ou em próxima avaliação)
        console.error('Erro ao atualizar média do profissional:', error);
      }

      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao criar avaliação' };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Busca todas as avaliações de um profissional
   * 
   * Retorna avaliações ordenadas por data (mais recente primeiro).
   * Ordenação manual para evitar necessidade de índices.
   * 
   * @param profissionalId - ID do profissional
   * @returns { success: boolean, data?: any[], error?: string }
   * 
   * @example
   * const result = await buscarAvaliacoesProfissional('prof123');
   * // result.data = [avaliacao1, avaliacao2, ...] ordenadas por data
   */
  const buscarAvaliacoesProfissional = async (profissionalId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado', data: [] };
    }

    try {
      // Busca sem orderBy para evitar problemas com índices
      // Ordenação será feita manualmente depois
      const q = query(
        collection(db, 'avaliacoes'),
        where('profissionalId', '==', profissionalId)
      );
      
      const querySnapshot = await getDocs(q);
      let dados = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Ordena manualmente por data de criação (mais recente primeiro)
      dados = dados.sort((a: any, b: any) => {
        const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
        const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
        return dataB.getTime() - dataA.getTime();
      });
      
      return { success: true, data: dados };
    } catch (error: any) {
      console.error('Erro ao buscar avaliações:', error);
      return { success: false, error: error.message || 'Erro ao buscar avaliações', data: [] };
    }
  };

  return {
    loading,
    criarAvaliacao,
    buscarAvaliacoesProfissional
  };
};

/**
 * Hook useMensagens - Gerenciamento de Mensagens/Chat
 * 
 * Gerencia mensagens em tempo real entre clientes e profissionais:
 * - Enviar mensagem
 * - Buscar mensagens de uma conversa
 * - Listener em tempo real para novas mensagens
 * - Listar conversas do usuário
 * - Marcar mensagens como lidas
 * 
 * Estrutura de dados:
 * - Coleção 'conversas/': Metadados das conversas
 * - Coleção 'mensagens/': Mensagens individuais
 * 
 * @returns Objeto com:
 * - loading: Se está carregando/salvando
 * - enviarMensagem: Envia nova mensagem
 * - buscarMensagens: Busca mensagens de uma conversa (com listener)
 * - criarOuObterConversa: Cria ou obtém conversa entre dois usuários
 * - buscarConversas: Lista conversas do usuário
 * - buscarConversasTempoReal: Listener em tempo real para conversas
 * - marcarComoLida: Marca mensagens como lidas
 * 
 * @example
 * const { enviarMensagem, buscarMensagens } = useMensagens();
 * 
 * // Enviar mensagem
 * await enviarMensagem('conv123', user.uid, 'Olá!');
 * 
 * // Buscar mensagens com listener
 * const unsubscribe = buscarMensagens('conv123', (mensagens) => {
 *   setMensagens(mensagens);
 * });
 */
export const useMensagens = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  /**
   * Cria ou obtém ID de conversa entre dois usuários
   * 
   * Cria uma conversa única baseada nos IDs dos participantes.
   * Se já existir, retorna o ID existente.
   * 
   * @param usuarioId - ID do cliente
   * @param profissionalId - ID do profissional
   * @param solicitacaoId - ID da solicitação relacionada (opcional)
   * @returns { success: boolean, conversaId?: string, error?: string }
   */
  const criarOuObterConversa = async (
    usuarioId: string,
    profissionalId: string,
    solicitacaoId?: string
  ) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Cria ID único baseado nos participantes (ordem alfabética para consistência)
      const participantes = [usuarioId, profissionalId].sort();
      const conversaId = `${participantes[0]}_${participantes[1]}`;

      // Verifica se conversa já existe
      const conversaRef = doc(db, 'conversas', conversaId);
      const conversaDoc = await getDoc(conversaRef);

      if (!conversaDoc.exists()) {
        // Cria nova conversa
        await setDoc(conversaRef, {
          id: conversaId,
          usuarioId,
          profissionalId,
          solicitacaoId: solicitacaoId || '',
          ultimaMensagem: '',
          ultimaMensagemData: serverTimestamp(),
          criadoEm: serverTimestamp(),
          atualizadoEm: serverTimestamp(),
        });
      } else if (solicitacaoId && !conversaDoc.data().solicitacaoId) {
        // Atualiza solicitacaoId se não existir
        await updateDoc(conversaRef, {
          solicitacaoId,
          atualizadoEm: serverTimestamp(),
        });
      }

      return { success: true, conversaId };
    } catch (error: any) {
      console.error('Erro ao criar/obter conversa:', error);
      return { success: false, error: error.message || 'Erro ao criar conversa' };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Envia uma mensagem em uma conversa
   * 
   * @param conversaId - ID da conversa
   * @param remetenteId - ID do usuário que está enviando
   * @param texto - Texto da mensagem (opcional se houver anexo)
   * @param tipo - Tipo da mensagem: 'texto', 'imagem', 'audio', 'arquivo'
   * @param anexoUrl - URL do anexo (imagem, áudio ou arquivo)
   * @param anexoNome - Nome do arquivo anexo
   * @returns { success: boolean, id?: string, error?: string }
   */
  const enviarMensagem = async (
    conversaId: string,
    remetenteId: string,
    texto: string = '',
    tipo: 'texto' | 'imagem' | 'audio' | 'arquivo' = 'texto',
    anexoUrl?: string,
    anexoNome?: string
  ) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    if (tipo === 'texto' && !texto.trim()) {
      return { success: false, error: 'Mensagem não pode estar vazia' };
    }

    if ((tipo === 'imagem' || tipo === 'audio' || tipo === 'arquivo') && !anexoUrl) {
      return { success: false, error: 'Anexo é obrigatório para este tipo de mensagem' };
    }

    setLoading(true);
    try {
      // Prepara preview da última mensagem
      let previewMensagem = '';
      if (tipo === 'texto') {
        previewMensagem = texto.trim();
      } else if (tipo === 'imagem') {
        previewMensagem = '📷 Imagem';
      } else if (tipo === 'audio') {
        previewMensagem = '🎤 Áudio';
      } else if (tipo === 'arquivo') {
        previewMensagem = `📎 ${anexoNome || 'Arquivo'}`;
      }

      // Cria mensagem
      const mensagemRef = await addDoc(collection(db, 'mensagens'), {
        conversaId,
        remetenteId,
        texto: texto.trim(),
        tipo,
        anexoUrl: anexoUrl || '',
        anexoNome: anexoNome || '',
        lida: false,
        criadoEm: serverTimestamp(),
      });

      // Atualiza metadados da conversa
      const conversaRef = doc(db, 'conversas', conversaId);
      await updateDoc(conversaRef, {
        ultimaMensagem: previewMensagem,
        ultimaMensagemData: serverTimestamp(),
        atualizadoEm: serverTimestamp(),
      });

      return { success: true, id: mensagemRef.id };
    } catch (error: any) {
      console.error('Erro ao enviar mensagem:', error);
      return { success: false, error: error.message || 'Erro ao enviar mensagem' };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Busca mensagens de uma conversa com listener em tempo real
   * 
   * @param conversaId - ID da conversa
   * @param callback - Função chamada quando mensagens mudam
   * @returns Função para cancelar o listener
   */
  const buscarMensagens = (
    conversaId: string,
    callback: (mensagens: any[]) => void
  ) => {
    if (!db) {
      console.warn('Firebase não foi inicializado');
      return () => {};
    }

    const q = query(
      collection(db, 'mensagens'),
      where('conversaId', '==', conversaId),
      orderBy('criadoEm', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const mensagens = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          criadoEm: doc.data().criadoEm?.toDate ? doc.data().criadoEm.toDate() : new Date(),
        }));
        callback(mensagens);
      },
      (error) => {
        console.error('Erro no listener de mensagens:', error);
        callback([]);
      }
    );

    return unsubscribe;
  };

  /**
   * Lista todas as conversas do usuário
   * 
   * @param userId - ID do usuário
   * @returns { success: boolean, data?: any[], error?: string }
   */
  const buscarConversas = async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Busca conversas onde é usuário
      const q1 = query(
        collection(db, 'conversas'),
        where('usuarioId', '==', userId)
      );

      const querySnapshot1 = await getDocs(q1);
      const conversas1 = querySnapshot1.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        ultimaMensagemData: doc.data().ultimaMensagemData?.toDate 
          ? doc.data().ultimaMensagemData.toDate() 
          : new Date(),
      }));

      // Busca conversas onde é profissional
      const q2 = query(
        collection(db, 'conversas'),
        where('profissionalId', '==', userId)
      );

      const querySnapshot2 = await getDocs(q2);
      const conversas2 = querySnapshot2.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        ultimaMensagemData: doc.data().ultimaMensagemData?.toDate 
          ? doc.data().ultimaMensagemData.toDate() 
          : new Date(),
      }));

      // Combina e ordena por data da última mensagem
      const todasConversas = [...conversas1, ...conversas2].sort((a: any, b: any) => {
        return b.ultimaMensagemData.getTime() - a.ultimaMensagemData.getTime();
      });

      return { success: true, data: todasConversas };
    } catch (error: any) {
      console.error('Erro ao buscar conversas:', error);
      return { success: false, error: error.message || 'Erro ao buscar conversas' };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Marca mensagens como lidas
   * 
   * @param conversaId - ID da conversa
   * @param userId - ID do usuário que está marcando como lida
   * @returns { success: boolean, error?: string }
   */
  const marcarComoLida = async (conversaId: string, userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      // Busca mensagens não lidas da conversa que não foram enviadas pelo próprio usuário
      const q = query(
        collection(db, 'mensagens'),
        where('conversaId', '==', conversaId),
        where('lida', '==', false)
      );

      const querySnapshot = await getDocs(q);
      const promises = querySnapshot.docs
        .filter(doc => doc.data().remetenteId !== userId)
        .map(docRef => updateDoc(docRef.ref, { lida: true }));

      await Promise.all(promises);
      return { success: true };
    } catch (error: any) {
      console.error('Erro ao marcar como lida:', error);
      return { success: false, error: error.message || 'Erro ao marcar como lida' };
    }
  };

  /**
   * Listener em tempo real para conversas do usuário
   * 
   * @param userId - ID do usuário
   * @param callback - Função chamada quando conversas mudam
   * @returns Função para cancelar o listener
   */
  const buscarConversasTempoReal = (
    userId: string,
    callback: (conversas: any[]) => void
  ) => {
    if (!db) {
      console.warn('Firebase não foi inicializado');
      return () => {};
    }

    let conversas1: any[] = [];
    let conversas2: any[] = [];

    // Listener para conversas onde é usuário
    const q1 = query(
      collection(db, 'conversas'),
      where('usuarioId', '==', userId)
    );

    const unsubscribe1 = onSnapshot(
      q1,
      (snapshot) => {
        conversas1 = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          ultimaMensagemData: doc.data().ultimaMensagemData?.toDate 
            ? doc.data().ultimaMensagemData.toDate() 
            : new Date(),
        }));
        
        // Combina e ordena
        const todas = [...conversas1, ...conversas2].sort((a: any, b: any) => {
          return b.ultimaMensagemData.getTime() - a.ultimaMensagemData.getTime();
        });
        callback(todas);
      },
      (error) => {
        console.error('Erro no listener de conversas (usuário):', error);
      }
    );

    // Listener para conversas onde é profissional
    const q2 = query(
      collection(db, 'conversas'),
      where('profissionalId', '==', userId)
    );

    const unsubscribe2 = onSnapshot(
      q2,
      (snapshot) => {
        conversas2 = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          ultimaMensagemData: doc.data().ultimaMensagemData?.toDate 
            ? doc.data().ultimaMensagemData.toDate() 
            : new Date(),
        }));
        
        // Combina e ordena
        const todas = [...conversas1, ...conversas2].sort((a: any, b: any) => {
          return b.ultimaMensagemData.getTime() - a.ultimaMensagemData.getTime();
        });
        callback(todas);
      },
      (error) => {
        console.error('Erro no listener de conversas (profissional):', error);
      }
    );

    return () => {
      unsubscribe1();
      unsubscribe2();
    };
  };

  /**
   * Atualiza status de "digitando..." do usuário na conversa
   * 
   * @param conversaId - ID da conversa
   * @param userId - ID do usuário
   * @param digitando - Se está digitando ou não
   * @returns { success: boolean, error?: string }
   */
  const atualizarStatusDigitando = async (
    conversaId: string,
    userId: string,
    digitando: boolean
  ) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      const conversaRef = doc(db, 'conversas', conversaId);
      const conversaDoc = await getDoc(conversaRef);
      
      if (!conversaDoc.exists()) {
        return { success: false, error: 'Conversa não encontrada' };
      }

      const conversaData = conversaDoc.data();
      const campoDigitando = userId === conversaData.usuarioId
        ? 'usuarioDigitando'
        : 'profissionalDigitando';

      await updateDoc(conversaRef, {
        [campoDigitando]: digitando,
        atualizadoEm: serverTimestamp(),
      });

      return { success: true };
    } catch (error: any) {
      console.error('Erro ao atualizar status digitando:', error);
      return { success: false, error: error.message || 'Erro ao atualizar status' };
    }
  };

  /**
   * Busca mensagens por texto (busca nas conversas)
   * 
   * @param userId - ID do usuário
   * @param termoBusca - Termo a buscar
   * @returns { success: boolean, data?: any[], error?: string }
   */
  const buscarMensagensPorTexto = async (
    userId: string,
    termoBusca: string
  ) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    if (!termoBusca.trim()) {
      return { success: true, data: [] };
    }

    setLoading(true);
    try {
      // Busca todas as conversas do usuário
      const resultadoConversas = await buscarConversas(userId);
      if (!resultadoConversas.success || !resultadoConversas.data) {
        return { success: true, data: [] };
      }

      const conversasIds = resultadoConversas.data.map((c: any) => c.id);
      const termoLower = termoBusca.toLowerCase();

      // Busca mensagens em todas as conversas
      const todasMensagens: any[] = [];
      for (const conversaId of conversasIds) {
        const q = query(
          collection(db, 'mensagens'),
          where('conversaId', '==', conversaId)
        );
        const querySnapshot = await getDocs(q);
        querySnapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.texto && data.texto.toLowerCase().includes(termoLower)) {
            todasMensagens.push({
              id: doc.id,
              ...data,
              conversaId,
              criadoEm: data.criadoEm?.toDate ? data.criadoEm.toDate() : new Date(),
            });
          }
        });
      }

      // Ordena por data (mais recente primeiro)
      todasMensagens.sort((a, b) => b.criadoEm.getTime() - a.criadoEm.getTime());

      return { success: true, data: todasMensagens };
    } catch (error: any) {
      console.error('Erro ao buscar mensagens:', error);
      return { success: false, error: error.message || 'Erro ao buscar mensagens' };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    criarOuObterConversa,
    enviarMensagem,
    buscarMensagens,
    buscarConversas,
    buscarConversasTempoReal,
    marcarComoLida,
    atualizarStatusDigitando,
    buscarMensagensPorTexto,
  };
};
