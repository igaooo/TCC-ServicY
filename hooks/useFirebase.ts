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
    
    // Timeout de segurança para evitar loading infinito
    const timeoutId = setTimeout(() => {
      console.warn('⚠️ useAuth: Timeout - parando loading após 10 segundos');
      setLoading(false);
    }, 10000);
    
    let isUnsubscribed = false;
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (isUnsubscribed) return;
      
      console.log('useAuth: Estado de autenticação mudou:', user ? 'Usuário logado' : 'Usuário não logado');
      setUser(user);
      setLoading(false);
      clearTimeout(timeoutId);
    }, (error) => {
      if (isUnsubscribed) return;
      
      console.error('❌ Erro no listener de autenticação:', error);
      setLoading(false);
      clearTimeout(timeoutId);
    });

    return () => {
      isUnsubscribed = true;
      clearTimeout(timeoutId);
      unsubscribe();
    };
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
  const buscandoRef = useRef(false);

  const buscarProfissionais = useCallback(async (categoria?: string, limite?: number) => {
    // Evita múltiplas execuções simultâneas
    if (buscandoRef.current) {
      return { success: true, data: [] };
    }

    if (!db) {
      setLoading(false);
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    buscandoRef.current = true;
    setLoading(true);
    
    try {
      let q;
      
      // Tenta fazer a query com orderBy, mas se falhar (por falta de índice), tenta sem
      try {
        q = query(
          collection(db, 'profissionais'),
          orderBy('avaliacao', 'desc')
        );
        
        if (categoria) {
          q = query(q, where('categoria', '==', categoria));
        }
        
        if (limite) {
          q = query(q, limit(limite));
        }
      } catch {
        // Se orderBy falhar (por falta de índice), tenta sem orderBy
        q = query(collection(db, 'profissionais'));
        
        if (categoria) {
          q = query(q, where('categoria', '==', categoria));
        }
        
        if (limite) {
          q = query(q, limit(limite));
        }
      }

      const querySnapshot = await getDocs(q);
      const dados = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setProfissionais(dados);
      
      // Se não encontrou nenhum profissional, ainda é sucesso (lista vazia)
      return { success: true, data: dados };
    } catch (error: any) {
      // Em caso de erro, define lista vazia e retorna sucesso (para não travar a UI)
      setProfissionais([]);
      return { success: true, data: [], error: error.message || 'Erro ao buscar profissionais' };
    } finally {
      buscandoRef.current = false;
      setLoading(false);
    }
  }, [db]);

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

  const verificarSeEhProfissional = useCallback(async (userId: string) => {
    if (!db || !userId) {
      return { success: false, isProfessional: false };
    }

    try {
      const q = query(
        collection(db, 'profissionais'),
        where('userId', '==', userId),
        limit(1)
      );

      const querySnapshot = await getDocs(q);
      const isProfessional = !querySnapshot.empty;
      const profissional = isProfessional ? { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } : null;
      
      return { success: true, isProfessional, profissional };
    } catch (error: any) {
      return { success: false, isProfessional: false, error: error.message };
    }
  }, [db]);

  return {
    profissionais,
    loading,
    buscarProfissionais,
    buscarCidadesDisponiveis,
    adicionarProfissional,
    atualizarProfissional,
    verificarSeEhProfissional
  };
};

// Hook para Firestore - Usuários
export const useUsuarios = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  const criarPerfilUsuario = useCallback(async (userId: string, dadosUsuario: any) => {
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
  }, [db]);

  const buscandoPerfilRef = useRef<string | null>(null);
  
  const buscarPerfilUsuario = useCallback(async (userId: string) => {
    // Evita múltiplas execuções simultâneas para o mesmo usuário
    if (buscandoPerfilRef.current === userId) {
      return { success: false, error: 'Busca já em andamento' };
    }

    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    if (!userId) {
      return { success: false, error: 'ID do usuário não fornecido' };
    }
    
    buscandoPerfilRef.current = userId;
    setLoading(true);
    
    try {
      const docRef = doc(db, 'usuarios', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return { success: true, data: { id: docSnap.id, ...data } };
      }
      
      return { success: false, error: 'Perfil não encontrado' };
    } catch (error: any) {
      // Verifica se é erro de permissão
      if (error.code === 'permission-denied' || error.message?.includes('permission')) {
        return { success: false, error: 'Permissão negada. Verifique as regras do Firestore.' };
      }
      
      return { success: false, error: error.message || 'Erro ao buscar perfil' };
    } finally {
      buscandoPerfilRef.current = null;
      setLoading(false);
    }
  }, [db]);

  const atualizarPerfilUsuario = useCallback(async (userId: string, dados: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }
    
    setLoading(true);
    try {
      // Verifica se o documento existe
      const docRef = doc(db, 'usuarios', userId);
      const docSnap = await getDoc(docRef);
      
      // Prepara os dados para salvar (garante que cidade e estado sempre sejam incluídos)
      const dadosParaSalvar: any = {
        ...dados,
        atualizadoEm: new Date()
      };
      
      // Garante que cidade e estado estejam sempre presentes (mesmo que vazios)
      if (!('cidade' in dadosParaSalvar)) {
        dadosParaSalvar.cidade = '';
      }
      if (!('estado' in dadosParaSalvar)) {
        dadosParaSalvar.estado = '';
      }
      
      // Debug: verificar dados antes de salvar no Firestore
      console.log('🔥 Salvando no Firestore:', {
        userId,
        dadosParaSalvar,
        documentoExiste: docSnap.exists()
      });
      
      if (docSnap.exists()) {
        // Se existe, atualiza
        await updateDoc(docRef, dadosParaSalvar);
        console.log('✅ Documento atualizado com sucesso');
      } else {
        // Se não existe, cria o documento
        await setDoc(docRef, {
          ...dadosParaSalvar,
          criadoEm: new Date()
        });
        console.log('✅ Documento criado com sucesso');
      }
      
      // Verifica se foi salvo corretamente
      const docVerificacao = await getDoc(docRef);
      if (docVerificacao.exists()) {
        const dadosSalvos = docVerificacao.data();
        console.log('✅ Dados salvos verificados:', {
          cidade: dadosSalvos.cidade,
          estado: dadosSalvos.estado
        });
      }
      
      return { success: true };
    } catch (error: any) {
      console.error('❌ Erro ao atualizar perfil:', error);
      return { success: false, error: error.message || 'Erro ao atualizar perfil' };
    } finally {
      setLoading(false);
    }
  }, [db]);

  const excluirPerfilUsuario = useCallback(async (userId: string) => {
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
  }, [db]);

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
      const dadosParaSalvar = {
        ...dadosSolicitacao,
        status: 'pendente',
        criadoEm: new Date()
      };
      console.log('💾 Salvando solicitação no Firebase:', dadosParaSalvar);
      
      const docRef = await addDoc(collection(db, 'solicitacoes'), dadosParaSalvar);
      console.log('✅ Solicitação criada com sucesso! ID:', docRef.id, 'ProfissionalId:', dadosSolicitacao.profissionalId);
      return { success: true, id: docRef.id };
    } catch (error: any) {
      console.error('❌ Erro ao criar solicitação:', error);
      return { success: false, error: error.message || 'Erro ao criar solicitação' };
    } finally {
      setLoading(false);
    }
  };

  const buscarSolicitacoesUsuario = async (userId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    if (!userId) {
      return { success: false, error: 'ID do usuário não fornecido' };
    }

    try {
      // Remove orderBy para evitar necessidade de índice composto
      const q = query(
        collection(db, 'solicitacoes'), 
        where('usuarioId', '==', userId)
      );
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
      
      console.log('📥 Solicitações do usuário encontradas:', dados.length);
      return { success: true, data: dados };
    } catch (error: any) {
      console.error('❌ Erro ao buscar solicitações do usuário:', error);
      return { success: false, error: error.message || 'Erro ao buscar solicitações' };
    }
  };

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
        q = query(
          collection(db, 'solicitacoes'), 
          where('profissionalId', '==', profissionalId),
          where('status', '==', 'pendente')
        );
      } else {
        // Busca todas as solicitações - sem orderBy para evitar necessidade de índice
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

  const atualizarStatusSolicitacao = async (solicitacaoId: string, status: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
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

// Hook para Firestore - Avaliações
export const useAvaliacoes = () => {
  const { db } = useFirebaseContext();
  const [loading, setLoading] = useState(false);

  const criarAvaliacao = async (profissionalId: string, usuarioId: string, nota: number, comentario?: string, categorias?: any) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado' };
    }

    setLoading(true);
    try {
      // Salva a avaliação principal
      const avaliacaoData: any = {
        profissionalId,
        usuarioId,
        nota,
        criadoEm: new Date()
      };

      if (comentario) {
        avaliacaoData.comentario = comentario;
      }

      // Se houver categorias (qualidade, preço, etc), salva também
      if (categorias) {
        avaliacaoData.categorias = categorias;
        // Calcula a média das categorias como nota geral
        const valores = Object.values(categorias).filter((v): v is number => typeof v === 'number');
        avaliacaoData.nota = valores.reduce((acc, val) => acc + val, 0) / valores.length;
      }

      const docRef = await addDoc(collection(db, 'avaliacoes'), avaliacaoData);

      // Atualiza a média de avaliações do profissional
      try {
        // Busca todas as avaliações do profissional
        const avaliacoesQuery = query(
          collection(db, 'avaliacoes'),
          where('profissionalId', '==', profissionalId)
        );
        const avaliacoesSnapshot = await getDocs(avaliacoesQuery);
        const todasAvaliacoes = avaliacoesSnapshot.docs.map(doc => doc.data().nota || 0);
        const mediaAvaliacao = todasAvaliacoes.reduce((acc, nota) => acc + nota, 0) / todasAvaliacoes.length;

        // Atualiza o profissional
        const profissionalRef = doc(db, 'profissionais', profissionalId);
        await updateDoc(profissionalRef, {
          avaliacao: mediaAvaliacao,
          numeroAvaliacoes: todasAvaliacoes.length,
          atualizadoEm: new Date()
        });
      } catch (error) {
        console.error('Erro ao atualizar média do profissional:', error);
        // Não falha a criação da avaliação se atualizar a média falhar
      }

      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro ao criar avaliação' };
    } finally {
      setLoading(false);
    }
  };

  const buscarAvaliacoesProfissional = async (profissionalId: string) => {
    if (!db) {
      return { success: false, error: 'Firebase não foi inicializado', data: [] };
    }

    try {
      // Busca sem orderBy para evitar problemas com índices, ordena manualmente depois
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
