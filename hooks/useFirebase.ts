import { useEffect, useState } from 'react';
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
  deleteDoc
} from 'firebase/firestore';
import { useFirebaseContext } from '../config/FirebaseProvider';

// Hook para autenticação
export const useAuth = () => {
  const { auth, isInitialized } = useFirebaseContext();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isInitialized || !auth) {
      console.warn('Firebase Auth não está inicializado ainda');
      setLoading(false);
      return;
    }

    console.log('useAuth: Configurando listener de autenticação...');
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('useAuth: Estado de autenticação mudou:', user ? 'Usuário logado' : 'Usuário não logado');
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [auth, isInitialized]);

  const login = async (email: string, password: string) => {
    if (!auth) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: result.user };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao fazer login' };
    }
  };

  const register = async (email: string, password: string, displayName?: string) => {
    if (!auth) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      if (displayName && result.user) {
        await updateProfile(result.user, { displayName });
      }
      
      return { success: true, user: result.user };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao criar conta' };
    }
  };

  const logout = async () => {
    if (!auth) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      await signOut(auth);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao fazer logout' };
    }
  };

  return {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isInitialized
  };
};

// Hook para Firestore - Profissionais
export const useProfissionais = () => {
  const { db } = useFirebaseContext();
  const [profissionais, setProfissionais] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const buscarProfissionais = async (categoria?: string, limite?: number) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      let q = query(
        collection(db, 'profissionais'),
        orderBy('avaliacao', 'desc')
      );
      
      if (categoria) {
        q = query(q, where('categoria', '==', categoria));
      }
      
      if (limite) {
        q = query(q, limit(limite));
      }

      const querySnapshot = await getDocs(q);
      const dados = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setProfissionais(dados);
      return { success: true, data: dados };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao buscar profissionais' };
    } finally {
      setLoading(false);
    }
  };

  const adicionarProfissional = async (dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      const docRef = await addDoc(collection(db, 'profissionais'), dados);
      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao adicionar profissional' };
    }
  };

  const atualizarProfissional = async (id: string, dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      await updateDoc(doc(db, 'profissionais', id), dados);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao atualizar profissional' };
    }
  };

  const buscarCidadesDisponiveis = async () => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    try {
      const querySnapshot = await getDocs(collection(db, 'profissionais'));
      const cidades = new Set<string>();
      
      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.cidade && data.cidade.trim() !== '') {
          cidades.add(data.cidade.trim());
        }
      });
      
      const cidadesArray = Array.from(cidades).sort();
      return { success: true, data: cidadesArray };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao buscar cidades' };
    }
  };

  return {
    profissionais,
    loading,
    buscarProfissionais,
    buscarCidadesDisponiveis,
    adicionarProfissional,
    atualizarProfissional
  };
};

// Hook para Firestore - Usuários
export const useUsuarios = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  const criarPerfilUsuario = async (userId: string, dadosUsuario: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      await setDoc(doc(db, 'usuarios', userId), {
        ...dadosUsuario,
        criadoEm: new Date()
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao criar perfil' };
    } finally {
      setLoading(false);
    }
  };

  const buscarPerfilUsuario = async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      const docRef = doc(db, 'usuarios', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { success: true, data: { id: docSnap.id, ...docSnap.data() } };
      }
      
      return { success: false, error: 'Perfil não encontrado' };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao buscar perfil' };
    } finally {
      setLoading(false);
    }
  };

  const atualizarPerfilUsuario = async (userId: string, dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      await updateDoc(doc(db, 'usuarios', userId), {
        ...dados,
        atualizadoEm: new Date()
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao atualizar perfil' };
    } finally {
      setLoading(false);
    }
  };

  const excluirPerfilUsuario = async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'usuarios', userId));
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao excluir perfil' };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    criarPerfilUsuario,
    buscarPerfilUsuario,
    atualizarPerfilUsuario,
    excluirPerfilUsuario
  };
};

// Hook para Firestore - Solicitações de Contato
export const useSolicitacoes = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  const criarSolicitacao = async (dadosSolicitacao: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      const docRef = await addDoc(collection(db, 'solicitacoes'), {
        ...dadosSolicitacao,
        status: 'pendente',
        criadoEm: new Date()
      });
      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao criar solicitação' };
    } finally {
      setLoading(false);
    }
  };

  const buscarSolicitacoesUsuario = async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      const q = query(
        collection(db, 'solicitacoes'), 
        where('usuarioId', '==', userId),
        orderBy('criadoEm', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const dados = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return { success: true, data: dados };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao buscar solicitações' };
    } finally {
      setLoading(false);
    }
  };

  const atualizarStatusSolicitacao = async (solicitacaoId: string, status: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, 'solicitacoes', solicitacaoId), { status });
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
    atualizarStatusSolicitacao
  };
};
