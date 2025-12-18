import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { useProfissionais, useFavoritos, useAuth } from '../hooks/useFirebase';
import { useFirebaseContext } from '../config/FirebaseProvider';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import * as Haptics from 'expo-haptics';

// Componente da tela de resultados de busca
// Exibe profissionais filtrados e permite ordenação e favoritar
export default function SearchResultsScreen() {
  const params = useLocalSearchParams();
  const { db } = useFirebaseContext();
  const { profissionais, buscarProfissionais, buscarCidadesDisponiveis, loading: profissionaisLoading } = useProfissionais();
  const { user } = useAuth();
  const { favoritarProfissional, desfavoritarProfissional, buscarFavoritos, loading: favoritosLoading } = useFavoritos();
  
  // Estado do termo de busca (inicializado com parâmetro da rota)
  const termoInicial = (params.termo as string) || '';
  const [busca, setBusca] = useState(termoInicial);
  
  // Estado que armazena os IDs dos profissionais favoritados
  const [favoritos, setFavoritos] = useState<string[]>([]);
  
  // Estado que controla a ordem de classificação (true = melhor para pior, false = pior para melhor)
  const [ordenacaoAscendente, setOrdenacaoAscendente] = useState(true);
  
  // Estados para filtro de cidade
  const [cidadeSelecionada, setCidadeSelecionada] = useState<string>('');
  const [cidadesDisponiveis, setCidadesDisponiveis] = useState<string[]>([]);
  const [mostrarModalCidade, setMostrarModalCidade] = useState(false);
  
  // Estados para controlar o modal de compartilhamento de dados
  const [mostrarModalCompartilhamento, setMostrarModalCompartilhamento] = useState(false);
  const [aceitouCompartilhamento, setAceitouCompartilhamento] = useState(false);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState<any>(null);
  const router = useRouter();

  // Estado local para profissionais (será atualizado pelo listener em tempo real)
  // Usa um ref para rastrear se já recebeu dados do listener
  const [profissionaisLocais, setProfissionaisLocais] = useState<any[]>([]);
  const listenerIniciadoRef = useRef(false);
  
  // Carrega profissionais do Firebase quando o componente monta
  useEffect(() => {
    const carregarProfissionais = async () => {
      // Sempre busca todos os profissionais primeiro
      // O filtro será feito localmente no useMemo
      console.log('Carregando profissionais do Firebase...');
      const resultado = await buscarProfissionais(undefined, 100); // Busca até 100 profissionais
      console.log('Profissionais carregados:', resultado.data?.length || 0);
      if (resultado.data && resultado.data.length > 0) {
        console.log('Primeiro profissional:', resultado.data[0]);
      }
    };
    carregarProfissionais();
  }, [buscarProfissionais]);

  // Listener em tempo real para atualizar profissionais automaticamente
  useEffect(() => {
    if (!db) return;

    let q;
    try {
      q = query(
        collection(db, 'profissionais'),
        orderBy('avaliacao', 'desc'),
        limit(100)
      );
    } catch (error) {
      // Se orderBy falhar, tenta sem orderBy
      q = query(
        collection(db, 'profissionais'),
        limit(100)
      );
    }

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const dados = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProfissionaisLocais(dados);
        listenerIniciadoRef.current = true;
      },
      (error) => {
        console.warn('Erro no listener de profissionais:', error);
      }
    );

    return () => unsubscribe();
  }, [db]);

  // Atualiza o termo de busca quando os parâmetros da rota mudarem
  useEffect(() => {
    if (params.termo) {
      setBusca(params.termo as string);
    }
  }, [params.termo]);

  // Carrega cidades disponíveis quando o componente monta
  useEffect(() => {
    const carregarCidades = async () => {
      const resultado = await buscarCidadesDisponiveis();
      if (resultado.success && resultado.data && resultado.data.length > 0) {
        setCidadesDisponiveis(resultado.data);
      }
    };
    carregarCidades();
  }, [buscarCidadesDisponiveis]);

  // Carrega favoritos do usuário quando o componente monta
  useEffect(() => {
    const carregarFavoritos = async () => {
      if (!user?.uid) return;
      const resultado = await buscarFavoritos(user.uid);
      if (resultado.success && resultado.data) {
        const favoritosIds = resultado.data.map((fav: any) => fav.profissionalId);
        setFavoritos(favoritosIds);
      }
    };
    carregarFavoritos();
  }, [user?.uid, buscarFavoritos]);


  // Filtra e ordena profissionais por nota de avaliação (memoizado para performance)
  // Usa profissionaisLocais se o listener já iniciou, senão usa profissionais do hook
  const profissionaisParaUsar = listenerIniciadoRef.current ? profissionaisLocais : profissionais;
  const profissionaisOrdenados = useMemo(() => {
    let profissionaisFiltrados = [...profissionaisParaUsar];
    
    console.log('Filtrando profissionais:', {
      total: profissionaisParaUsar.length,
      busca: busca.trim(),
      profissionaisFiltradosInicial: profissionaisFiltrados.length
    });
    
    // Filtra por termo de busca (se houver) - busca case-insensitive e parcial
    if (busca.trim()) {
      const termoBusca = busca.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // Remove acentos
      profissionaisFiltrados = profissionaisFiltrados.filter(prof => {
        const nome = (prof.nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const especialidade = (prof.especialidade || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const categoria = (prof.categoria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        
        // Verifica também o array de serviços
        const servicos = Array.isArray(prof.servicos) 
          ? prof.servicos.map((s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
          : [];
        const temServicoMatch = servicos.some((servico: string) => servico.includes(termoBusca));
        
        const match = nome.includes(termoBusca) ||
               especialidade.includes(termoBusca) ||
               categoria.includes(termoBusca) ||
               temServicoMatch;
        
        if (match) {
          console.log('Match encontrado:', prof.nome, { nome, especialidade, categoria, servicos, termoBusca });
        }
        
        return match;
      });
      
      console.log('📊 Após filtro de busca:', profissionaisFiltrados.length, 'profissionais');
    }
    
    // Filtra por cidade se houver uma selecionada
    // Normaliza espaços e compara case-insensitive para evitar problemas
    if (cidadeSelecionada) {
      const cidadeNormalizada = cidadeSelecionada.trim();
      const totalAntes = profissionaisFiltrados.length;
      profissionaisFiltrados = profissionaisFiltrados.filter(prof => {
        const cidadeProf = (prof.cidade || '').trim();
        // Compara ignorando maiúsculas/minúsculas e espaços
        const match = cidadeProf.toLowerCase() === cidadeNormalizada.toLowerCase();
        // Debug: log para profissionais sem cidade
        if (!cidadeProf && match === false) {
          console.log('Profissional sem cidade:', prof.nome, 'ID:', prof.id);
        }
        return match;
      });
      console.log(`Filtro de cidade: ${totalAntes} -> ${profissionaisFiltrados.length} profissionais (cidade: "${cidadeNormalizada}")`);
    }
    
    // Ordena por avaliação
    return profissionaisFiltrados.sort((a, b) => {
      const avaliacaoA = a.avaliacao || 0;
      const avaliacaoB = b.avaliacao || 0;
      
      if (ordenacaoAscendente) {
        // Ordena do melhor para o pior (maior nota primeiro)
        return avaliacaoB - avaliacaoA;
      } else {
        // Ordena do pior para o melhor (menor nota primeiro)
        return avaliacaoA - avaliacaoB;
      }
    });
  }, [ordenacaoAscendente, cidadeSelecionada, busca, profissionaisParaUsar]);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const searchScaleAnim = useRef(new Animated.Value(1)).current;
  const cardAnimations = useRef<{ [key: number]: Animated.Value }>({}).current;

  useEffect(() => {
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Inicializar animações dos cards
    profissionaisOrdenados.forEach((prof, index) => {
      if (!cardAnimations[prof.id]) {
        cardAnimations[prof.id] = new Animated.Value(0);
      }
      Animated.timing(cardAnimations[prof.id], {
        toValue: 1,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    });
  }, [fadeAnim, slideAnim, cardAnimations, ordenacaoAscendente, profissionaisOrdenados]);

  // Função que adiciona ou remove um profissional dos favoritos
  const toggleFavorito = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!user?.uid) {
      Alert.alert('Aviso', 'Você precisa estar logado para favoritar profissionais');
      return;
    }

    // Cria animação se não existir
    if (!cardAnimations[id]) {
      cardAnimations[id] = new Animated.Value(1);
    }
    
    // Animação visual ao favoritar/desfavoritar
    Animated.sequence([
      Animated.timing(cardAnimations[id], {
        toValue: 1.08,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(cardAnimations[id], {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Verifica se já está favoritado
    const jaFavoritado = favoritos.includes(id);
    
    if (jaFavoritado) {
      // Remove dos favoritos
      const resultado = await desfavoritarProfissional(user.uid, id);
      if (resultado.success) {
        setFavoritos(prev => prev.filter(favId => favId !== id));
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao remover dos favoritos');
      }
    } else {
      // Adiciona aos favoritos
      const resultado = await favoritarProfissional(user.uid, id);
      if (resultado.success) {
        setFavoritos(prev => [...prev, id]);
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao adicionar aos favoritos');
      }
    }
  };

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

  // Handler para o botão "Contratar" - abre modal de compartilhamento
  const handleContratar = (item: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Animação visual do card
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
      // Abre o modal de compartilhamento de dados
      setProfissionalSelecionado(item);
      setAceitouCompartilhamento(false);
      setMostrarModalCompartilhamento(true);
    });
  };

  // Confirma o compartilhamento e navega para a tela de solicitação de contato
  const handleConfirmarCompartilhamento = () => {
    if (!aceitouCompartilhamento) {
      Alert.alert('Atenção', 'Você precisa aceitar o compartilhamento de dados para continuar.');
      return;
    }

    if (!profissionalSelecionado) return;

    setMostrarModalCompartilhamento(false);
    
    // Navega para a tela de solicitação de contato com os dados do profissional
    const avaliacao = profissionalSelecionado.avaliacao || 0;
    const nota = typeof avaliacao === 'number' ? avaliacao : parseFloat(avaliacao) || 0;
    
    router.push({
      pathname: '/ContactRequestScreen',
      params: {
        profissionalId: profissionalSelecionado.id || '',
        nome: profissionalSelecionado.nome || 'Profissional',
        especialidade: profissionalSelecionado.especialidade || profissionalSelecionado.categoria || '',
        avaliacao: nota.toString(),
        nota: nota.toString(),
        imagemId: profissionalSelecionado.id || '',
      },
    });

    // Limpa o estado do modal
    setProfissionalSelecionado(null);
    setAceitouCompartilhamento(false);
  };

  // Cancela o compartilhamento e fecha o modal
  const handleCancelarCompartilhamento = () => {
    setMostrarModalCompartilhamento(false);
    setProfissionalSelecionado(null);
    setAceitouCompartilhamento(false);
  };

  // Alterna a ordem de classificação dos profissionais
  const handleOrdenarPorAvaliacao = () => {
    setOrdenacaoAscendente(!ordenacaoAscendente);
  };

  // Função helper para determinar qual serviço/categoria mostrar no card
  // Prioriza categoria (nome do serviço) sobre especialidade (que pode conter descrições)
  const obterTextoExibicao = (item: any): string => {
    // Prioriza categoria porque ela contém o nome do serviço (ex: "Eletricista")
    // A especialidade pode conter descrições longas (ex: "Manutenção Elétrica Industrial")
    if (item.categoria) {
      const categoria = item.categoria;
      // Capitaliza a primeira letra
      return categoria.charAt(0).toUpperCase() + categoria.slice(1);
    }
    
    // Se não houver categoria, verifica se especialidade é um nome simples (1-2 palavras)
    // Se for muito longa (mais de 2 palavras), provavelmente é uma descrição, então ignora
    if (item.especialidade) {
      const especialidade = item.especialidade.trim();
      const palavras = especialidade.split(/\s+/).length;
      
      // Se especialidade tem 2 palavras ou menos, provavelmente é um nome de serviço válido
      // Se tiver mais, provavelmente é uma descrição e não deve ser usada
      if (palavras <= 2) {
        return especialidade;
      }
      // Se for muito longa, não usa (vai para o fallback)
    }
    
    // Fallback: se não houver categoria nem especialidade válida, tenta usar serviços
    if (Array.isArray(item.servicos) && item.servicos.length > 0) {
      return item.servicos[0];
    }
    
    return 'Profissional';
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={['#D97904', '#ff8c42']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Resultados da Busca</Text>
      </LinearGradient>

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
              placeholder="Buscar profissionais..."
              placeholderTextColor="#999"
              style={styles.searchInput}
              value={busca}
              onChangeText={setBusca}
              onFocus={handleSearchFocus}
              onBlur={handleSearchBlur}
            />
            {busca.length > 0 && (
              <TouchableOpacity onPress={() => setBusca('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Filtros */}
        <View style={styles.filtersContainer}>
          <Text style={styles.resultsCount}>
            {profissionaisOrdenados.length} profissional{profissionaisOrdenados.length !== 1 ? 'is' : ''} encontrado{profissionaisOrdenados.length !== 1 ? 's' : ''}
            {cidadeSelecionada && ` em ${cidadeSelecionada}`}
          </Text>
          <View style={styles.filterButtonsRow}>
            <TouchableOpacity 
              style={styles.filterButton}
              onPress={() => setMostrarModalCidade(true)}
            >
              <Ionicons name="location" size={16} color="#D97904" />
              <Text style={styles.filterText}>
                {cidadeSelecionada || 'Filtrar por Cidade'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.filterButton}
              onPress={handleOrdenarPorAvaliacao}
            >
              <Ionicons 
                name={ordenacaoAscendente ? "arrow-down-outline" : "arrow-up-outline"} 
                size={16} 
                color="#D97904" 
              />
              <Text style={styles.filterText}>Ordenar por Avaliação</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      {profissionaisLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97904" />
          <Text style={styles.loadingText}>Carregando profissionais...</Text>
        </View>
      ) : profissionaisOrdenados.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Nenhum profissional encontrado</Text>
          <Text style={styles.emptySubtext}>
            {busca.trim() ? `Tente buscar por outro termo` : 'Tente usar o Seed de Dados para popular o banco'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={profissionaisOrdenados}
          keyExtractor={(item) => item.id || String(Math.random())}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const itemId = item.id || String(index);
            const avaliacao = item.avaliacao || 0;
            const nota = typeof avaliacao === 'number' ? avaliacao : parseFloat(avaliacao) || 0;
            
            // Garantir que a animação existe
            if (!cardAnimations[itemId]) {
              cardAnimations[itemId] = new Animated.Value(1);
            }
            
            return (
              <Animated.View 
                style={[
                  styles.card,
                  {
                    opacity: cardAnimations[itemId],
                    transform: [
                      { 
                        translateY: cardAnimations[itemId].interpolate({
                          inputRange: [0, 1],
                          outputRange: [50, 0],
                        })
                      },
                      { scale: cardAnimations[itemId] }
                    ]
                  }
                ]}
              >
                {item.imagem ? (
                  <Image source={{ uri: item.imagem }} style={styles.image} />
                ) : (
                  <View style={[styles.image, styles.imagePlaceholder]}>
                    <Ionicons name="person" size={40} color="#ccc" />
                  </View>
                )}
                <View style={styles.cardInfo}>
                  <View style={styles.cardHeader}>
                    <View style={styles.nameContainer}>
                      <Text style={styles.nome}>{item.nome || 'Profissional'}</Text>
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>
                          {item.disponivel !== false ? 'Disponível' : 'Indisponível'}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => toggleFavorito(itemId)}>
                      <Ionicons
                        name={favoritos.includes(itemId) ? 'heart' : 'heart-outline'}
                        size={22}
                        color={favoritos.includes(itemId) ? '#ff4444' : '#ccc'}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.especialidade}>
                    {obterTextoExibicao(item)}
                  </Text>
                  <View style={styles.ratingRow}>
                    <View style={styles.ratingItem}>
                      <Ionicons name="star" size={14} color="#FFD700" />
                      <Text style={styles.ratingText}>{nota.toFixed(1)}</Text>
                      {item.numeroAvaliacoes && (
                        <Text style={styles.ratingCount}>
                          {' '}({item.numeroAvaliacoes})
                        </Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.bottomRow}>
                    <View style={styles.stars}>
                      {Array.from({ length: Math.floor(nota) }).map((_, i) => (
                        <Ionicons key={i} name="star" size={14} color="#FFD700" />
                      ))}
                      {nota % 1 >= 0.5 && Math.floor(nota) < 5 && (
                        <Ionicons name="star-half" size={14} color="#FFD700" />
                      )}
                      {Math.floor(nota) === 0 && (
                        <Text style={styles.noRatingText}>Sem avaliações</Text>
                      )}
                    </View>
                    <TouchableOpacity
                      style={styles.button}
                      onPress={() => handleContratar(item)}
                    >
                      <Text style={styles.buttonText}>Contratar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Animated.View>
            );
          }}
        />
      )}

      {/* Modal de Seleção de Cidade */}
      <Modal
        visible={mostrarModalCidade}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMostrarModalCidade(false)}
      >
        <TouchableWithoutFeedback onPress={() => setMostrarModalCidade(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderLeft}>
                    <Ionicons name="location" size={32} color="#D97904" />
                    <Text style={styles.modalTitle}>Filtrar por Cidade</Text>
                  </View>
                  <TouchableOpacity 
                    onPress={() => setMostrarModalCidade(false)}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={24} color="#666" />
                  </TouchableOpacity>
                </View>
            
            <ScrollView style={styles.cidadesList} nestedScrollEnabled>
              <TouchableOpacity
                style={[
                  styles.cidadeItem,
                  !cidadeSelecionada && styles.cidadeItemSelected
                ]}
                onPress={() => {
                  setCidadeSelecionada('');
                  setMostrarModalCidade(false);
                }}
              >
                <Text style={[
                  styles.cidadeItemText,
                  !cidadeSelecionada && styles.cidadeItemTextSelected
                ]}>
                  Todas as cidades
                </Text>
                {!cidadeSelecionada && (
                  <Ionicons name="checkmark" size={18} color="#D97904" />
                )}
              </TouchableOpacity>
              {cidadesDisponiveis.map((cidade, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.cidadeItem,
                    cidadeSelecionada === cidade && styles.cidadeItemSelected
                  ]}
                  onPress={() => {
                    setCidadeSelecionada(cidade);
                    setMostrarModalCidade(false);
                  }}
                >
                  <Text style={[
                    styles.cidadeItemText,
                    cidadeSelecionada === cidade && styles.cidadeItemTextSelected
                  ]}>
                    {cidade}
                  </Text>
                  {cidadeSelecionada === cidade && (
                    <Ionicons name="checkmark" size={18} color="#D97904" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Modal de Compartilhamento de Dados */}
      <Modal
        visible={mostrarModalCompartilhamento}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelarCompartilhamento}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="information-circle" size={32} color="#D97904" />
              <Text style={styles.modalTitle}>Compartilhamento de Dados</Text>
            </View>
            
            <Text style={styles.modalText}>
              Para solicitar contato com o profissional, é necessário compartilhar seus dados de contato (nome, telefone e e-mail) para que ele possa entrar em contato com você.
            </Text>

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setAceitouCompartilhamento(!aceitouCompartilhamento)}
            >
              <View style={[
                styles.checkbox,
                aceitouCompartilhamento && styles.checkboxChecked
              ]}>
                {aceitouCompartilhamento && (
                  <Ionicons name="checkmark" size={16} color="#fff" />
                )}
              </View>
              <Text style={styles.checkboxText}>
                Aceito compartilhar meus dados com o profissional
              </Text>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={handleCancelarCompartilhamento}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.modalButtonConfirm,
                  !aceitouCompartilhamento && styles.modalButtonDisabled
                ]}
                onPress={handleConfirmarCompartilhamento}
                disabled={!aceitouCompartilhamento}
              >
                <Text style={styles.modalButtonConfirmText}>Continuar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 12,
    color: '#fff',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#fff',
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
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  filtersContainer: {
    marginTop: 8,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginBottom: 12,
  },
  filterButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D97904',
    gap: 4,
  },
  filterText: {
    fontSize: 12,
    color: '#D97904',
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 24,
    marginBottom: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(217, 121, 4, 0.1)',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 15,
    borderWidth: 3,
    borderColor: '#D97904',
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cardInfo: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  nameContainer: {
    flex: 1,
  },
  nome: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  statusBadge: {
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 10,
    color: '#2e7d32',
    fontWeight: '600',
  },
  especialidade: {
    color: '#D97904',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  experiencia: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  ratingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  button: {
    backgroundColor: '#D97904',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  closeButton: {
    padding: 4,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  modalText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
    marginBottom: 24,
    textAlign: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingVertical: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D97904',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#D97904',
  },
  checkboxText: {
    flex: 1,
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalButtonConfirm: {
    backgroundColor: '#D97904',
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  modalButtonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  modalButtonCancelText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  modalButtonConfirmText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cidadesList: {
    maxHeight: 300,
    marginVertical: 10,
  },
  cidadeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cidadeItemSelected: {
    backgroundColor: '#fff5e6',
  },
  cidadeItemText: {
    fontSize: 15,
    color: '#666',
  },
  cidadeItemTextSelected: {
    color: '#D97904',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  imagePlaceholder: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingCount: {
    fontSize: 12,
    color: '#999',
  },
  noRatingText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
});

