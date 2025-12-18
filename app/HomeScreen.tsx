import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useAuth, useProfissionais, useUsuarios, useSolicitacoes, useMensagens, useFavoritos } from '../hooks/useFirebase';
import { useFirebaseContext } from '../config/FirebaseProvider';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useNotificacoes } from '../hooks/useNotificacoes';
import * as Haptics from 'expo-haptics';

const { height: screenHeight } = Dimensions.get('window');

// Componente principal da tela inicial
// Exibe profissionais populares, categorias e permite busca
export default function HomeScreen() {
  const router = useRouter();
  const { db } = useFirebaseContext();
  const { user, logout } = useAuth();
  const { profissionais, buscarProfissionais, loading: profissionaisLoading, verificarSeEhProfissional } = useProfissionais();
  const { buscarPerfilUsuario } = useUsuarios();
  const { buscarSolicitacoesProfissional, atualizarStatusSolicitacao } = useSolicitacoes();
  const { iniciarListener, pararListener } = useNotificacoes();
  const { favoritarProfissional, desfavoritarProfissional, buscarFavoritos } = useFavoritos();
  
  // Estado para o termo de busca digitado pelo usuário
  const [termoPesquisa, setTermoPesquisa] = useState('');
  
  // Estado para controlar a visibilidade do menu de perfil
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  // Estado com os dados do usuário logado
  const [usuarioData, setUsuarioData] = useState<any>(null);
  
  // Estados para controlar os modais de notificações e compartilhamento
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showShareDataModal, setShowShareDataModal] = useState(false);
  const [shareDataConsent, setShareDataConsent] = useState(false);
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] = useState<any>(null);
  
  // Estado para solicitações pendentes do Firebase
  const [solicitacoesPendentes, setSolicitacoesPendentes] = useState<any[]>([]);
  const [, setCarregandoSolicitacoes] = useState(false);
  const [, setEhProfissional] = useState(false);
  const [profissionalId, setProfissionalId] = useState<string | null>(null);
  
  // Estado para favoritos
  const [favoritos, setFavoritos] = useState<string[]>([]);
  
  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const profileScaleAnim = useRef(new Animated.Value(1)).current;
  const searchScaleAnim = useRef(new Animated.Value(1)).current;
  const cardAnimations = useRef<{ [key: number]: Animated.Value }>({}).current;
  const menuFadeAnim = useRef(new Animated.Value(0)).current;
  const menuScaleAnim = useRef(new Animated.Value(0.8)).current;
  const notificationScaleAnim = useRef(new Animated.Value(1)).current;
  const notificationModalAnim = useRef(new Animated.Value(0)).current;

  // Refs para evitar carregamentos repetidos
  const profissionaisCarregadosRef = useRef(false);
  const perfilCarregadoRef = useRef(false);
  const profissionalVerificadoRef = useRef<string | null>(null);
  const ultimoProfissionalIdRef = useRef<string | null>(null);

  // Função que carrega a lista de profissionais do Firebase
  const carregarProfissionais = useCallback(async () => {
    // Evita carregar múltiplas vezes
    if (profissionaisCarregadosRef.current) {
      return;
    }

    profissionaisCarregadosRef.current = true;
    await buscarProfissionais(undefined, 10);
  }, [buscarProfissionais]);

  // Função que carrega os dados do perfil do usuário logado
  const carregarDadosUsuario = useCallback(async () => {
    if (!user) {
      setUsuarioData(null);
      perfilCarregadoRef.current = false;
      return;
    }

    // Evita carregar múltiplas vezes para o mesmo usuário
    if (perfilCarregadoRef.current) {
      return;
    }

    perfilCarregadoRef.current = true;

    try {
      // Busca o perfil completo no Firestore
      const resultado = await buscarPerfilUsuario(user.uid);
      if (resultado.success && resultado.data) {
        setUsuarioData(resultado.data);
      } else {
        // Fallback: usa dados do Firebase Auth se não encontrar no Firestore
        setUsuarioData({
          nome: user.displayName || 'Usuário',
          email: user.email || ''
        });
      }
    } catch {
      // Fallback para dados do Firebase Auth em caso de erro
      setUsuarioData({
        nome: user.displayName || 'Usuário',
        email: user.email || ''
      });
    }
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Inicia listener de notificações para novas mensagens
  useEffect(() => {
    if (!user?.uid) {
      pararListener();
      return;
    }

    const cleanup = iniciarListener();
    return () => {
      if (cleanup) cleanup();
    };
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Verifica se o usuário é profissional e busca o ID do profissional
  useEffect(() => {
    if (!user?.uid) {
      setEhProfissional(false);
      setProfissionalId(null);
      setSolicitacoesPendentes([]);
      profissionalVerificadoRef.current = '';
      ultimoProfissionalIdRef.current = null;
      return;
    }

    // Evita múltiplas execuções para o mesmo usuário
    if (profissionalVerificadoRef.current === user.uid) {
      return;
    }

    profissionalVerificadoRef.current = user.uid;
    
    const verificarProfissional = async () => {
      try {
        const resultado = await verificarSeEhProfissional(user.uid);
        if (resultado.success && resultado.isProfessional && resultado.profissional) {
          setEhProfissional(true);
          setProfissionalId(resultado.profissional.id);
        } else {
          setEhProfissional(false);
          setProfissionalId(null);
          setSolicitacoesPendentes([]);
        }
      } catch (error) {
        console.error('Erro ao verificar se é profissional:', error);
        setEhProfissional(false);
        setProfissionalId(null);
      }
    };

    verificarProfissional();
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Listener em tempo real para solicitações pendentes quando o profissionalId for encontrado
  useEffect(() => {
    if (!profissionalId || !db) {
      setSolicitacoesPendentes([]);
      ultimoProfissionalIdRef.current = null;
      return;
    }

    // Reseta o ref quando o profissionalId muda
    if (ultimoProfissionalIdRef.current !== profissionalId) {
      ultimoProfissionalIdRef.current = profissionalId;
    }

    setCarregandoSolicitacoes(true);

    // Query sem orderBy para evitar necessidade de índice composto
    // Ordenação será feita manualmente após buscar os dados
    const q = query(
      collection(db, 'solicitacoes'),
      where('profissionalId', '==', profissionalId),
      where('status', '==', 'pendente')
    );

    // Listener em tempo real
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const dados = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Ordena manualmente por data (mais recente primeiro)
        dados.sort((a: any, b: any) => {
          const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
          const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
          return dataB.getTime() - dataA.getTime(); // Descendente (mais recente primeiro)
        });

        // Formata as solicitações para o formato esperado
        const solicitacoesFormatadas = dados.map((solicitacao: any) => ({
          id: solicitacao.id,
          usuarioId: solicitacao.usuarioId,
          profissionalId: solicitacao.profissionalId,
          nomeUsuario: solicitacao.nomeUsuario || 'Usuário',
          telefoneUsuario: solicitacao.telefoneUsuario || '',
          emailUsuario: solicitacao.emailUsuario || '',
          mensagem: solicitacao.mensagem || '',
          status: solicitacao.status || 'pendente',
          criadoEm: solicitacao.criadoEm?.toDate ? solicitacao.criadoEm.toDate() : new Date(solicitacao.criadoEm || Date.now())
        }));

        console.log('📬 Solicitações pendentes atualizadas:', solicitacoesFormatadas.length);
        setSolicitacoesPendentes(solicitacoesFormatadas);
        setCarregandoSolicitacoes(false);
      },
      (error) => {
        console.error('Erro no listener de solicitações:', error);
        setCarregandoSolicitacoes(false);
        // Em caso de erro, tenta buscar uma vez usando a função antiga
        buscarSolicitacoesProfissional(profissionalId).then(resultado => {
          if (resultado.success && resultado.data) {
            const solicitacoesFormatadas = resultado.data.map((solicitacao: any) => ({
              id: solicitacao.id,
              usuarioId: solicitacao.usuarioId,
              profissionalId: solicitacao.profissionalId,
              nomeUsuario: solicitacao.nomeUsuario || 'Usuário',
              telefoneUsuario: solicitacao.telefoneUsuario || '',
              emailUsuario: solicitacao.emailUsuario || '',
              mensagem: solicitacao.mensagem || '',
              status: solicitacao.status || 'pendente',
              criadoEm: solicitacao.criadoEm?.toDate ? solicitacao.criadoEm.toDate() : new Date(solicitacao.criadoEm || Date.now())
            }));
            setSolicitacoesPendentes(solicitacoesFormatadas);
          }
        });
      }
    );

    return () => {
      unsubscribe();
    };
  }, [profissionalId, db]); // eslint-disable-line react-hooks/exhaustive-deps

  // Carrega profissionais e dados do usuário quando o componente montar ou usuário mudar
  useEffect(() => {
    // Reseta flags quando o usuário muda
    if (user?.uid) {
      if (perfilCarregadoRef.current && !usuarioData) {
        perfilCarregadoRef.current = false;
      }
    } else {
      perfilCarregadoRef.current = false;
      profissionaisCarregadosRef.current = false;
      profissionalVerificadoRef.current = null;
      ultimoProfissionalIdRef.current = null;
    }

    carregarProfissionais();
    carregarDadosUsuario();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]); // Remove dependências que mudam constantemente

  // Função que realiza o logout do usuário
  const handleLogout = async () => {
    const resultado = await logout();
    if (resultado.success) {
      router.replace('/LoginScreen');
    } else {
      Alert.alert('Erro', resultado.error || 'Erro ao fazer logout');
    }
  };

  // Verifica se o usuário já é profissional antes de navegar
  const handleSejaProfissional = async () => {
    if (!user?.uid) {
      Alert.alert('Atenção', 'Você precisa estar logado para se cadastrar como profissional.');
      return;
    }

    // Verifica se já é profissional
    const resultado = await verificarSeEhProfissional(user.uid);
    
    if (resultado.success && resultado.isProfessional) {
      Alert.alert('Atenção', 'Você já é um profissional.');
      return;
    }

    // Se não for profissional, navega para a tela de cadastro
    router.push('/ProfessionalRegistrationScreen');
  };

  // Memoiza a lista de profissionais populares, usando dados do Firebase
  const profissionaisPopulares = useMemo(() => {
    if (profissionais.length > 0) {
      return profissionais.map(prof => ({
        id: prof.id,
        nome: prof.nome,
        especialidade: prof.especialidade,
        imagem: prof.imagem ? { uri: prof.imagem } : require('../assets/default_profile.jpg'),
        avaliacao: prof.avaliacao || 4.0,
        nota: prof.avaliacao || 4.0,
        avaliacaoPercent: `${Math.round((prof.avaliacao || 4.0) * 20)}%`,
      }));
    }
    
    // Retorna array vazio quando não houver profissionais
    return [];
  }, [profissionais]);

  useEffect(() => {
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Inicializar animações dos cards
    profissionaisPopulares.forEach((prof, index) => {
      if (!cardAnimations[prof.id]) {
        cardAnimations[prof.id] = new Animated.Value(0);
      }
      Animated.timing(cardAnimations[prof.id], {
        toValue: 1,
        duration: 400,
        delay: index * 150,
        useNativeDriver: true,
      }).start();
    });
  }, [fadeAnim, slideAnim, cardAnimations, profissionaisPopulares]);

  // Função que realiza a busca de profissionais com o termo digitado
  const buscar = () => {
    // Animação visual do campo de busca
    Animated.sequence([
      Animated.timing(searchScaleAnim, {
        toValue: 0.98,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(searchScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Navega para a tela de resultados se houver termo de busca
    if (termoPesquisa.trim() !== '') {
      router.push({ pathname: '/SearchResultsScreen', params: { termo: termoPesquisa } });
    }
  };

  // Função preparada para Firebase
  // const toggleFavorito = (id: number) => {
  //   // Animação do card
  //   Animated.sequence([
  //     Animated.timing(cardAnimations[id], {
  //       toValue: 1.05,
  //       duration: 100,
  //       useNativeDriver: true,
  //     }),
  //     Animated.timing(cardAnimations[id], {
  //       toValue: 1,
  //       duration: 100,
  //       useNativeDriver: true,
  //     }),
  //   ]).start();

  //   setFavoritos(prev => 
  //     prev.includes(id) 
  //       ? prev.filter(favId => favId !== id)
  //       : [...prev, id]
  //   );
  // };

  const handleSearchFocus = () => {
    Animated.timing(searchScaleAnim, {
      toValue: 1.02,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleSearchBlur = () => {
    Animated.timing(searchScaleAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  // Função preparada para Firebase
  // const toggleCategoria = (categoria: string) => {
  //   setCategoriasSelecionadas(prev => 
  //     prev.includes(categoria)
  //       ? prev.filter(cat => cat !== categoria)
  //       : [...prev, categoria]
  //   );
  // };

  const handleProfilePress = () => {
    // Animação de press
    Animated.sequence([
      Animated.timing(profileScaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(profileScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Toggle do menu
    if (showProfileMenu) {
      // Fechar menu
      Animated.parallel([
        Animated.timing(menuFadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(menuScaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowProfileMenu(false);
      });
    } else {
      // Abrir menu
      setShowProfileMenu(true);
      Animated.parallel([
        Animated.timing(menuFadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(menuScaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  // Função que trata a seleção de uma opção do menu de perfil
  const handleMenuOption = (option: 'profile' | 'history' | 'services' | 'dashboard' | 'chats' | 'map' | 'favorites' | 'logout') => {
    // Fecha o menu com animação
    Animated.parallel([
      Animated.timing(menuFadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(menuScaleAnim, {
        toValue: 0.8,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowProfileMenu(false);
      
      // Navega para a tela correspondente ou executa ação
      if (option === 'profile') {
        router.push('/ProfileScreen');
      } else if (option === 'history') {
        router.push('/HistoryScreen');
      } else if (option === 'services') {
        router.push('/ServicesScreen');
      } else if (option === 'dashboard') {
        router.push('/DashboardScreen');
      } else if (option === 'chats') {
        router.push('/ChatListScreen');
      } else if (option === 'map') {
        router.push('/MapScreen');
      } else if (option === 'favorites') {
        router.push('/FavoritesScreen');
      } else if (option === 'logout') {
        handleLogout();
      }
    });
  };

  const closeProfileMenu = () => {
    if (showProfileMenu) {
      Animated.parallel([
        Animated.timing(menuFadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(menuScaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowProfileMenu(false);
      });
    }
  };

  const handleNotificationPress = () => {
    // Animação do botão
    Animated.sequence([
      Animated.timing(notificationScaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(notificationScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Abrir modal
    setShowNotificationsModal(true);
    Animated.timing(notificationModalAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeNotificationsModal = () => {
    Animated.timing(notificationModalAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setShowNotificationsModal(false);
    });
  };

  // Abre o modal de compartilhamento de dados ao aprovar uma solicitação
  const abrirModalCompartilhamento = (solicitacao: any) => {
    setSolicitacaoSelecionada(solicitacao);
    setShareDataConsent(false);

    // Fecha o modal de notificações para evitar sobreposição visual
    closeNotificationsModal();

    // Aguarda a animação de fechamento antes de abrir o modal de compartilhamento
    setTimeout(() => {
      setShowShareDataModal(true);
    }, 220);
  };

  // Fecha o modal de compartilhamento e opcionalmente reabre as notificações
  const fecharModalCompartilhamento = (reabrirNotificacoes = false) => {
    setShowShareDataModal(false);
    setShareDataConsent(false);
    setSolicitacaoSelecionada(null);

    if (reabrirNotificacoes) {
      // Reabre a lista de notificações após pequena pausa
      setTimeout(() => {
        handleNotificationPress();
      }, 150);
    }
  };

  // Função interna que aprova a solicitação no Firebase
  const handleAprovarSolicitacaoInterno = async (solicitacaoId: string) => {
    try {
      // Busca dados da solicitação para criar conversa
      const solicitacao = solicitacoesPendentes.find(s => s.id === solicitacaoId);
      
      // Atualiza o status no Firebase
      const resultado = await atualizarStatusSolicitacao(solicitacaoId, 'aceita');
      if (!resultado.success) {
        Alert.alert('Erro', resultado.error || 'Erro ao atualizar solicitação no Firebase');
        return;
      }

      // Cria conversa automaticamente quando aprova solicitação
      if (solicitacao && user?.uid) {
        try {
          await criarOuObterConversa(
            solicitacao.usuarioId,
            user.uid,
            solicitacaoId
          );
        } catch (error) {
          console.warn('Erro ao criar conversa:', error);
          // Não bloqueia a aprovação se criar conversa falhar
        }
      }

      // Remove a solicitação da lista local após sucesso
      setSolicitacoesPendentes(prev => prev.filter(s => s.id !== solicitacaoId));

      Alert.alert('Sucesso', 'Solicitação aprovada com sucesso! Você pode conversar com o cliente agora.');
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao aprovar solicitação: ' + error.message);
    }
  };

  // Confirma o compartilhamento de dados e aprova a solicitação
  const confirmarCompartilhamento = async () => {
    if (!shareDataConsent || !solicitacaoSelecionada) {
      return;
    }

    await handleAprovarSolicitacaoInterno(solicitacaoSelecionada.id);
    fecharModalCompartilhamento();
  };

  // Handler para aprovar uma solicitação (abre modal de compartilhamento)
  const handleAprovarSolicitacao = (solicitacao: any) => {
    abrirModalCompartilhamento(solicitacao);
  };

  // Função que recusa uma solicitação de contato
  const handleRecusarSolicitacao = async (solicitacaoId: string) => {
    try {
      // Atualiza o status no Firebase
      const resultado = await atualizarStatusSolicitacao(solicitacaoId, 'recusada');
      if (!resultado.success) {
        Alert.alert('Erro', resultado.error || 'Erro ao atualizar solicitação no Firebase');
        return;
      }

      // Remove da lista local após sucesso
      setSolicitacoesPendentes(prev => 
        prev.filter(s => s.id !== solicitacaoId)
      );

      Alert.alert('Solicitação Recusada', 'A solicitação foi recusada.');
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao recusar solicitação: ' + error.message);
    }
  };

  // Formata uma data para exibir há quanto tempo foi criada (ex: "2 horas atrás")
  const formatarData = (data: Date) => {
    const agora = new Date();
    const diferenca = agora.getTime() - data.getTime();
    const horas = Math.floor(diferenca / (1000 * 60 * 60));
    const dias = Math.floor(horas / 24);

    if (dias > 0) {
      return `${dias} dia${dias > 1 ? 's' : ''} atrás`;
    } else if (horas > 0) {
      return `${horas} hora${horas > 1 ? 's' : ''} atrás`;
    } else {
      const minutos = Math.floor(diferenca / (1000 * 60));
      return `${minutos} minuto${minutos > 1 ? 's' : ''} atrás`;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={['#D97904', '#ff8c42']}
          style={styles.header}
        >
          <Animated.View
            style={[
              styles.headerContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.headerText}>
              <Text style={styles.ola}>
                Olá, {usuarioData?.nome || 'Usuário'}!
              </Text>
              <Text style={styles.titulo}>Procure seu profissional</Text>
            </View>
            <View style={styles.profileMenuContainer}>
              <TouchableOpacity 
                onPress={handleNotificationPress} 
                style={styles.notificationButton}
              >
                <Animated.View style={{ transform: [{ scale: notificationScaleAnim }] }}>
                  <View style={styles.notificationIconContainer}>
                    <Ionicons name="notifications" size={20} color="#D97904" />
                    {solicitacoesPendentes.length > 0 && (
                      <View style={styles.notificationBadge} />
                    )}
                  </View>
                </Animated.View>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleProfilePress} style={styles.profileButton}>
                <View style={styles.profileContainer}>
                  <Animated.View style={{ transform: [{ scale: profileScaleAnim }] }}>
                    <View style={styles.profileIconContainer}>
                      <Ionicons name="person" size={24} color="#D97904" />
                    </View>
                  </Animated.View>
                </View>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </LinearGradient>

      {/* Campo de busca */}
      <Animated.View
        style={[
          styles.searchSection,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Animated.View style={{ transform: [{ scale: searchScaleAnim }] }}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Procurar profissionais..."
              placeholderTextColor="#999"
              value={termoPesquisa}
              onChangeText={setTermoPesquisa}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
              returnKeyType="search"
              onSubmitEditing={buscar}
            />
            {termoPesquisa.length > 0 && (
              <TouchableOpacity onPress={() => setTermoPesquisa('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </Animated.View>

      {/* Botão Seja um Profissional */}
      <Animated.View
        style={[
          styles.sejaProfissionalSection,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.sejaProfissionalButton}
          onPress={handleSejaProfissional}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#D97904', '#ff8c42']}
            style={styles.sejaProfissionalGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.sejaProfissionalContent}>
              <View style={styles.sejaProfissionalIcon}>
                <Ionicons name="briefcase" size={24} color="#fff" />
              </View>
              <View style={styles.sejaProfissionalText}>
                <Text style={styles.sejaProfissionalTitle}>Seja um Profissional</Text>
                <Text style={styles.sejaProfissionalSubtitle}>
                  Ofereça seus serviços na plataforma
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Profissionais diversos */}
      <View style={styles.secaoContainer}>
        <Text style={styles.secaoTitulo}>Profissionais diversos</Text>
        <View style={styles.secaoDivider} />
      </View>
      <View style={styles.diversoContainer}>
        <FlatList
          horizontal
          data={[
            { id: 1, nome: 'Eletricista', icon: 'flash', cor: '#FFD700' },
            { id: 2, nome: 'Encanador', icon: 'water', cor: '#4A90E2' },
            { id: 3, nome: 'Pintor', icon: 'brush', cor: '#E94B3C' },
            { id: 4, nome: 'Pedreiro', icon: 'construct', cor: '#8B7355' },
            { id: 5, nome: 'Carpinteiro', icon: 'hammer', cor: '#A0522D' },
            { id: 6, nome: 'Jardineiro', icon: 'leaf', cor: '#228B22' },
            { id: 7, nome: 'Marceneiro', icon: 'cube', cor: '#8B4513' },
            { id: 8, nome: 'Calheiro', icon: 'home', cor: '#1E90FF' },
          ]}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.categoriaCard}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({
                  pathname: '/SearchResultsScreen',
                  params: { termo: item.nome },
                });
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.categoriaIconContainer, { backgroundColor: `${item.cor}20` }]}>
                <Ionicons name={item.icon as any} size={28} color={item.cor} />
              </View>
              <Text style={styles.categoriaNome}>{item.nome}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.categoriasList}
          showsHorizontalScrollIndicator={false}
        />
      </View>

      {/* Profissionais populares */}
      <Animated.View
        style={[
          styles.popularSection,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.secaoContainer}>
          <Text style={styles.secaoTitulo}>Profissionais populares</Text>
          <View style={styles.secaoDivider} />
        </View>
        
        {profissionaisLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#D97904" />
            <Text style={styles.loadingText}>Carregando profissionais...</Text>
          </View>
        ) : profissionaisPopulares.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="person-outline" size={48} color="#D97904" style={{ opacity: 0.5 }} />
            <Text style={styles.emptyText}>Nenhum profissional encontrado</Text>
            <Text style={styles.emptySubtext}>Adicione profissionais de exemplo no banco.</Text>
          </View>
        ) : (
          <FlatList
            horizontal
            data={profissionaisPopulares}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => {
              // Garantir que a animação existe
              if (!cardAnimations[item.id]) {
                cardAnimations[item.id] = new Animated.Value(1);
              }
              
              return (
                <TouchableOpacity
                  onPress={() => {
                    // Haptic feedback
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // Animação ao toque
                    Animated.sequence([
                      Animated.timing(cardAnimations[item.id], {
                        toValue: 0.92,
                        duration: 100,
                        useNativeDriver: true,
                      }),
                      Animated.spring(cardAnimations[item.id], {
                        toValue: 1,
                        friction: 3,
                        tension: 40,
                        useNativeDriver: true,
                      }),
                    ]).start(() => {
                      // Navegar para a tela de solicitar contato com os dados do profissional
                      router.push({
                        pathname: '/ContactRequestScreen',
                        params: {
                          profissionalId: item.id.toString(),
                          nome: item.nome,
                          especialidade: item.especialidade,
                          avaliacao: item.avaliacaoPercent || `${Math.round(item.avaliacao * 20)}%`,
                          nota: item.nota?.toString() || item.avaliacao?.toString() || '4.5',
                          imagemId: item.id.toString(),
                        },
                      });
                    });
                  }}
                  activeOpacity={0.8}
                >
                  <Animated.View
                    style={[
                      styles.profCardPop,
                      {
                        opacity: cardAnimations[item.id],
                        transform: [
                          { 
                            translateY: cardAnimations[item.id].interpolate({
                              inputRange: [0, 1],
                              outputRange: [50, 0],
                            })
                          },
                          { scale: cardAnimations[item.id] }
                        ]
                      }
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.favoriteButtonHome}
                      onPress={async (e) => {
                        e.stopPropagation();
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        if (!user?.uid) {
                          Alert.alert('Aviso', 'Você precisa estar logado para favoritar profissionais');
                          return;
                        }
                        const itemId = item.id.toString();
                        const jaFavoritado = favoritos.includes(itemId);
                        if (jaFavoritado) {
                          const resultado = await desfavoritarProfissional(user.uid, itemId);
                          if (resultado.success) {
                            setFavoritos(prev => prev.filter(id => id !== itemId));
                          }
                        } else {
                          const resultado = await favoritarProfissional(user.uid, itemId);
                          if (resultado.success) {
                            setFavoritos(prev => [...prev, itemId]);
                          }
                        }
                      }}
                    >
                      <Ionicons
                        name={favoritos.includes(item.id.toString()) ? 'heart' : 'heart-outline'}
                        size={20}
                        color={favoritos.includes(item.id.toString()) ? '#ff4444' : '#fff'}
                      />
                    </TouchableOpacity>
                    <Image source={item.imagem} style={styles.profImagePop} />
                    <Text style={styles.profNome}>{item.nome}</Text>
                    <Text style={styles.profEsp}>{item.especialidade}</Text>
                    <View style={styles.ratingContainer}>
                      <View style={styles.stars}>
                        {Array.from({ length: Math.floor(item.avaliacao) }).map((_, i) => (
                          <Ionicons key={i} name="star" size={12} color="#FFD700" />
                        ))}
                      </View>
                      <Text style={styles.ratingText}>{item.avaliacao}</Text>
                    </View>
                  </Animated.View>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}
            showsHorizontalScrollIndicator={false}
          />
        )}
      </Animated.View>
      </ScrollView>

      {/* Modal para o menu dropdown */}
      <Modal
        visible={showProfileMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={closeProfileMenu}
      >
        <TouchableWithoutFeedback onPress={closeProfileMenu}>
          <View style={styles.modalOverlay}>
            <Animated.View
              style={[
                styles.profileMenu,
                {
                  opacity: menuFadeAnim,
                  transform: [{ scale: menuScaleAnim }]
                }
              ]}
            >
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('profile')}
              >
                <Ionicons name="person-outline" size={20} color="#333" />
                <Text style={styles.menuItemText}>Perfil</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('history')}
              >
                <Ionicons name="time-outline" size={20} color="#333" />
                <Text style={styles.menuItemText}>Histórico</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('services')}
              >
                <Ionicons name="construct-outline" size={20} color="#333" />
                <Text style={styles.menuItemText}>Serviços</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('dashboard')}
              >
                <Ionicons name="stats-chart-outline" size={20} color="#333" />
                <Text style={styles.menuItemText}>Dashboard</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('chats')}
              >
                <Ionicons name="chatbubbles-outline" size={20} color="#333" />
                <Text style={styles.menuItemText}>Conversas</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('map')}
              >
                <Ionicons name="map-outline" size={20} color="#333" />
                <Text style={styles.menuItemText}>Mapa</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('favorites')}
              >
                <Ionicons name="heart-outline" size={20} color="#ff4444" />
                <Text style={styles.menuItemText}>Favoritos</Text>
              </TouchableOpacity>
              
              <View style={styles.menuDivider} />
              
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption('logout')}
              >
                <Ionicons name="log-out-outline" size={20} color="#dc3545" />
                <Text style={[styles.menuItemText, { color: '#dc3545' }]}>Sair</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Modal de Compartilhamento de Dados */}
      <Modal
        visible={showShareDataModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => fecharModalCompartilhamento()}
      >
        <TouchableWithoutFeedback onPress={() => fecharModalCompartilhamento(true)}>
          <View style={styles.shareModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.shareModalContent}>
                <View style={styles.shareModalHeader}>
                  <Text style={styles.shareModalTitle}>Compartilhar dados do cliente</Text>
                  <TouchableOpacity onPress={() => fecharModalCompartilhamento(true)}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>

                <View style={styles.shareModalBody}>
                  <Text style={styles.shareModalDescription}>
                    Para prosseguir com a aprovação, confirme que você concorda em compartilhar
                    seus dados de contato com o cliente para atender a esta solicitação.
                  </Text>

                  <TouchableOpacity
                    onPress={() => setShareDataConsent(prev => !prev)}
                    style={styles.shareConsentRow}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={shareDataConsent ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={shareDataConsent ? '#28a745' : '#666'}
                    />
                    <Text style={styles.shareConsentText}>
                      Concordo em compartilhar meus dados com o cliente
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.shareModalActions}>
                  <TouchableOpacity
                    style={styles.shareModalCancel}
                    onPress={() => fecharModalCompartilhamento(true)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.shareModalCancelText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.shareModalConfirm, !shareDataConsent && styles.shareModalConfirmDisabled]}
                    onPress={confirmarCompartilhamento}
                    activeOpacity={shareDataConsent ? 0.85 : 1}
                    disabled={!shareDataConsent}
                  >
                    <Ionicons name="checkmark-circle" size={18} color="#fff" />
                    <Text style={styles.shareModalConfirmText}>Confirmar aprovação</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Modal de Notificações */}
      <Modal
        visible={showNotificationsModal}
        transparent={true}
        animationType="none"
        onRequestClose={closeNotificationsModal}
      >
        <TouchableWithoutFeedback onPress={closeNotificationsModal}>
          <View style={styles.notificationModalOverlay}>
            <TouchableWithoutFeedback>
              <Animated.View
                style={[
                  styles.notificationModalContent,
                  {
                    opacity: notificationModalAnim,
                    transform: [
                      {
                        translateY: notificationModalAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-50, 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.notificationModalHeader}>
                  <Text style={styles.notificationModalTitle}>
                    Solicitações Pendentes
                  </Text>
                  <TouchableOpacity onPress={closeNotificationsModal}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>

                {solicitacoesPendentes.length === 0 ? (
                  <View style={styles.emptyNotifications}>
                    <Ionicons name="checkmark-circle-outline" size={64} color="#ccc" />
                    <Text style={styles.emptyNotificationsText}>
                      Nenhuma solicitação pendente
                    </Text>
                  </View>
                ) : (
                  <View style={styles.notificationListContainer}>
                    <FlatList
                      data={solicitacoesPendentes}
                      keyExtractor={(item) => item.id}
                      contentContainerStyle={styles.notificationList}
                      showsVerticalScrollIndicator={true}
                      nestedScrollEnabled={true}
                      renderItem={({ item }) => (
                      <View style={styles.notificationCard}>
                        <View style={styles.notificationCardHeader}>
                          <View style={styles.notificationUserInfo}>
                            <View style={styles.notificationAvatar}>
                              <Ionicons name="person" size={24} color="#D97904" />
                            </View>
                            <View style={styles.notificationUserDetails}>
                              <Text style={styles.notificationUserName}>
                                {item.nomeUsuario}
                              </Text>
                              <Text style={styles.notificationTime}>
                                {formatarData(item.criadoEm)}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={styles.notificationContactInfo}>
                          <View style={styles.notificationContactRow}>
                            <Ionicons name="call" size={16} color="#666" />
                            <Text style={styles.notificationContactText}>
                              {item.telefoneUsuario}
                            </Text>
                          </View>
                          <View style={styles.notificationContactRow}>
                            <Ionicons name="mail" size={16} color="#666" />
                            <Text style={styles.notificationContactText}>
                              {item.emailUsuario}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.notificationMessage}>
                          <Text style={styles.notificationMessageText}>
                            {item.mensagem}
                          </Text>
                        </View>

                        <View style={styles.notificationActions}>
                          <TouchableOpacity
                            style={styles.notificationButtonRecusar}
                            onPress={() => handleRecusarSolicitacao(item.id)}
                          >
                            <Ionicons name="close-circle" size={20} color="#fff" />
                            <Text style={styles.notificationButtonTextRecusar}>
                              Recusar
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.notificationButtonAprovar}
                            onPress={() => handleAprovarSolicitacao(item)}
                          >
                            <Ionicons name="checkmark-circle" size={20} color="#fff" />
                            <Text style={styles.notificationButtonTextAprovar}>
                              Aprovar
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                    />
                  </View>
                )}
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  scrollContainer: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 120,
    paddingRight: 20,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    overflow: 'visible',
    zIndex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  ola: { 
    color: '#fff', 
    fontSize: 16,
    marginBottom: 4,
  },
  titulo: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 20 
  },
  profileMenuContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  profileButton: {
    padding: 8,
  },
  profileContainer: {
    position: 'relative',
    overflow: 'visible',
    width: 65,
    height: 65,
  },
  profileMenu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 8,
    minWidth: 150,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 15,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    fontWeight: '500',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#e9ecef',
    marginHorizontal: 8,
  },
  profileIconContainer: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#D97904',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  sejaProfissionalSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  sejaProfissionalButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  sejaProfissionalGradient: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  sejaProfissionalContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sejaProfissionalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sejaProfissionalText: {
    flex: 1,
  },
  sejaProfissionalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  sejaProfissionalSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
    marginTop: -10,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  secaoContainer: {
    marginTop: 30,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  secaoTitulo: {
    fontWeight: 'bold',
    fontSize: 20,
    color: '#333',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  secaoDivider: {
    height: 3,
    width: 50,
    backgroundColor: '#D97904',
    borderRadius: 2,
    marginBottom: 8,
  },
  diversoContainer: {
    marginHorizontal: 20,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  categoriasList: {
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  categoriaCard: {
    alignItems: 'center',
    marginRight: 8,
    width: 90,
    paddingVertical: 8,
  },
  categoriaIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 2.5,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  categoriaNome: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  popularSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  popularHeader: {
    marginHorizontal: 20,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verMais: {
    color: '#D97904',
    fontSize: 14,
    fontWeight: '600',
  },
  profCardPop: {
    width: 170,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 18,
    alignItems: 'center',
    marginHorizontal: 8,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(217, 121, 4, 0.1)',
    position: 'relative',
  },
  favoriteButtonHome: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    padding: 6,
  },
  profImagePop: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: '#D97904',
    marginBottom: 12,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  profNome: {
    marginBottom: 6,
    fontWeight: 'bold',
    fontSize: 15,
    color: '#333',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  profEsp: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: '500',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    width: '100%',
    marginTop: 4,
  },
  stars: {
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '700',
    marginLeft: 2,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    fontWeight: '600',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  preco: {
    fontSize: 12,
    color: '#D97904',
    fontWeight: '600',
  },
  // Estilos do botão de notificação
  notificationButton: {
    padding: 8,
  },
  notificationIconContainer: {
    position: 'relative',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D97904',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#dc3545',
    borderRadius: 6,
    width: 12,
    height: 12,
    borderWidth: 2,
    borderColor: '#fff',
  },
  // Estilos do modal de notificações
  notificationModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    overflow: 'hidden',
  },
  notificationModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  notificationModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  notificationListContainer: {
    height: screenHeight * 0.4, // 40% da altura da tela para permitir scroll
  },
  notificationList: {
    paddingBottom: 10,
  },
  notificationCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  notificationCardHeader: {
    marginBottom: 12,
  },
  notificationUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D97904',
    marginRight: 12,
  },
  notificationUserDetails: {
    flex: 1,
  },
  notificationUserName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#666',
  },
  notificationContactInfo: {
    marginBottom: 12,
    paddingLeft: 62,
  },
  notificationContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  notificationContactText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  notificationMessage: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#D97904',
  },
  notificationMessageText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  notificationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  notificationButtonRecusar: {
    flex: 1,
    backgroundColor: '#dc3545',
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  notificationButtonTextRecusar: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  notificationButtonAprovar: {
    flex: 1,
    backgroundColor: '#28a745',
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  notificationButtonTextAprovar: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyNotifications: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyNotificationsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  shareModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  shareModalContent: {
    backgroundColor: '#fff',
    borderRadius: 18,
    width: '100%',
    maxWidth: 380,
    paddingVertical: 22,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  shareModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  shareModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  shareModalBody: {
    gap: 16,
  },
  shareModalDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  shareConsentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  shareConsentText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  shareModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
  },
  shareModalCancel: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#e9ecef',
  },
  shareModalCancelText: {
    color: '#333',
    fontWeight: '600',
    fontSize: 14,
  },
  shareModalConfirm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#28a745',
  },
  shareModalConfirmDisabled: {
    backgroundColor: '#9acfa8',
  },
  shareModalConfirmText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
