import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
import { useProfissionais } from '../hooks/useFirebase';

const profissionais = [
  {
    id: 1,
    nome: 'Valmir Correia',
    experiencia: '7 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista1.jpg'),
    avaliacoes: '69 Avaliações',
    nota: 4.3,
    favorito: true,
    cidade: 'São Paulo',
  },
  {
    id: 2,
    nome: 'Gilberto Lopes',
    experiencia: '9 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista2.jpg'),
    avaliacoes: '78 Avaliações',
    nota: 3.7,
    favorito: false,
    cidade: 'Rio de Janeiro',
  },
  {
    id: 3,
    nome: 'Jadir Silva',
    experiencia: '5 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista3.jpg'),
    avaliacoes: '86 Avaliações',
    nota: 2.9,
    favorito: true,
    cidade: 'São Paulo',
  },
  {
    id: 4,
    nome: 'Eugênio Alves',
    experiencia: '6 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista4.jpg'),
    avaliacoes: '92 Avaliações',
    nota: 3.2,
    favorito: false,
    cidade: 'Belo Horizonte',
  },
];

// Componente da tela de resultados de busca
// Exibe profissionais filtrados e permite ordenação e favoritar
export default function SearchResultsScreen() {
  const params = useLocalSearchParams();
  const { buscarCidadesDisponiveis } = useProfissionais();
  
  // Estado do termo de busca (inicializado com parâmetro da rota)
  const termoInicial = (params.termo as string) || 'Eletricista';
  const [busca, setBusca] = useState(termoInicial);
  
  // Estado que armazena os IDs dos profissionais favoritados
  const [favoritos, setFavoritos] = useState<number[]>([1, 3]);
  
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

  // Carrega cidades disponíveis quando o componente monta
  useEffect(() => {
    const carregarCidades = async () => {
      const resultado = await buscarCidadesDisponiveis();
      if (resultado.success && resultado.data && resultado.data.length > 0) {
        // Se o Firebase retornou cidades, usa elas
        setCidadesDisponiveis(resultado.data);
      } else {
        // Fallback: extrai cidades dos profissionais mockados quando Firebase não está disponível
        const cidadesMockadas = Array.from(new Set(profissionais.map(p => p.cidade).filter(Boolean))).sort();
        setCidadesDisponiveis(cidadesMockadas);
      }
    };
    carregarCidades();
  }, [buscarCidadesDisponiveis]);

  // Atualiza o termo de busca quando os parâmetros da rota mudarem
  React.useEffect(() => {
    if (params.termo) {
      setBusca(params.termo as string);
    }
  }, [params.termo]);

  // Filtra e ordena profissionais por nota de avaliação (memoizado para performance)
  const profissionaisOrdenados = useMemo(() => {
    let profissionaisFiltrados = [...profissionais];
    
    // Filtra por cidade se houver uma selecionada
    if (cidadeSelecionada) {
      profissionaisFiltrados = profissionaisFiltrados.filter(prof => 
        prof.cidade === cidadeSelecionada
      );
    }
    
    // Ordena por nota
    return profissionaisFiltrados.sort((a, b) => {
      if (ordenacaoAscendente) {
        // Ordena do melhor para o pior (maior nota primeiro)
        return b.nota - a.nota;
      } else {
        // Ordena do pior para o melhor (menor nota primeiro)
        return a.nota - b.nota;
      }
    });
  }, [ordenacaoAscendente, cidadeSelecionada]);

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
  const toggleFavorito = (id: number) => {
    // Animação visual ao favoritar/desfavoritar
    Animated.sequence([
      Animated.timing(cardAnimations[id], {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(cardAnimations[id], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Atualiza a lista de favoritos
    setFavoritos(prev => 
      prev.includes(id) 
        ? prev.filter(favId => favId !== id) // Remove se já está nos favoritos
        : [...prev, id] // Adiciona se não está
    );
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
    // Animação visual do card
    Animated.sequence([
      Animated.timing(cardAnimations[item.id], {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(cardAnimations[item.id], {
        toValue: 1,
        duration: 100,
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
    router.push({
      pathname: '/ContactRequestScreen',
      params: {
        profissionalId: profissionalSelecionado.id.toString(),
        nome: profissionalSelecionado.nome,
        especialidade: profissionalSelecionado.especialidade,
        avaliacao: profissionalSelecionado.avaliacao,
        nota: profissionalSelecionado.nota.toString(),
        imagemId: profissionalSelecionado.id.toString(),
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

      <FlatList
        data={profissionaisOrdenados}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          // Garantir que a animação existe
          if (!cardAnimations[item.id]) {
            cardAnimations[item.id] = new Animated.Value(1);
          }
          
          return (
            <Animated.View 
              style={[
                styles.card,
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
            <Image source={item.imagem} style={styles.image} />
            <View style={styles.cardInfo}>
              <View style={styles.cardHeader}>
                <View style={styles.nameContainer}>
                  <Text style={styles.nome}>{item.nome}</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>Disponível</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => toggleFavorito(item.id)}>
                  <Ionicons
                    name={favoritos.includes(item.id) ? 'heart' : 'heart-outline'}
                    size={22}
                    color={favoritos.includes(item.id) ? '#ff4444' : '#ccc'}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.especialidade}>{item.especialidade}</Text>
              <View style={styles.ratingRow}>
                <View style={styles.ratingItem}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.ratingText}>{item.nota.toFixed(1)}</Text>
                </View>
              </View>
              <View style={styles.bottomRow}>
                <View style={styles.stars}>
                  {Array.from({ length: Math.floor(item.nota) }).map((_, i) => (
                    <Ionicons key={i} name="star" size={14} color="#FFD700" />
                  ))}
                  {item.nota % 1 >= 0.5 && Math.floor(item.nota) < 5 && (
                    <Ionicons name="star-half" size={14} color="#FFD700" />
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
    borderRadius: 20,
    marginBottom: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 15,
    borderWidth: 3,
    borderColor: '#D97904',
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
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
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
});

