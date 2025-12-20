// app/RequestContactScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth, useSolicitacoes, useUsuarios, useAvaliacoes } from '../hooks/useFirebase';
import * as Haptics from 'expo-haptics';

// Mapeamento de imagens mockadas por ID do profissional
const imagensMockadas: { [key: string]: any } = {
  '1': require('../assets/calheiro.jpg'), // Gilmar Antônio (Calheiro)
  '2': require('../assets/mario.jpg'), // Mario Mario (Encanador)
  // Eletricistas
  '3': require('../assets/eletricista1.jpg'),
  '4': require('../assets/eletricista2.jpg'),
  '5': require('../assets/eletricista3.jpg'),
  '6': require('../assets/eletricista4.jpg'),
};

// Componente da tela de solicitação de contato
// Permite que o usuário envie uma mensagem solicitando contato com um profissional
export default function RequestContactScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const { criarSolicitacao } = useSolicitacoes();
  const { buscarPerfilUsuario } = useUsuarios();
  const { buscarAvaliacoesProfissional } = useAvaliacoes();
  
  // Estado da mensagem que será enviada ao profissional
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);
  
  // Estado para armazenar as avaliações do profissional
  const [avaliacoesPorCategoria, setAvaliacoesPorCategoria] = useState<{
    'Qualidade do serviço': number;
    'Preço': number;
    'Pontualidade': number;
    'Trato Pessoal': number;
  } | null>(null);
  const [carregandoAvaliacoes, setCarregandoAvaliacoes] = useState(true);

  // Memoiza os dados do profissional baseado nos parâmetros da rota ou valores padrão
  const profissional = React.useMemo(() => {
    const imagemId = params.imagemId as string || '1';
    const nota = params.nota ? parseFloat(params.nota as string) : 4.2;
    
    return {
      id: (params.profissionalId as string) || 'prof-123',
      nome: (params.nome as string) || 'Cléber Almeida',
      especialidade: (params.especialidade as string) || 'Pintor',
      nota: nota,
      imagem: imagensMockadas[imagemId] || require('../assets/eletricista.jpg'),
      telefone: '(11) 99999-9999',
      email: 'profissional@servicy.com'
    };
  }, [params]);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const cardScaleAnim = useRef(new Animated.Value(0.9)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;
  const inputFocusAnim = useRef(new Animated.Value(0)).current;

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
      Animated.timing(cardScaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, cardScaleAnim]);

  // Busca as avaliações do profissional quando o componente carrega
  useEffect(() => {
    const carregarAvaliacoes = async () => {
      const profissionalId = profissional.id;
      if (!profissionalId) {
        setCarregandoAvaliacoes(false);
        return;
      }

      try {
        const resultado = await buscarAvaliacoesProfissional(profissionalId);
        
        if (resultado.success && resultado.data && resultado.data.length > 0) {
          // Calcula as médias das avaliações por categoria
          const categorias: { [key: string]: { soma: number; quantidade: number } } = {
            'Qualidade do serviço': { soma: 0, quantidade: 0 },
            'Preço': { soma: 0, quantidade: 0 },
            'Pontualidade': { soma: 0, quantidade: 0 },
            'Trato Pessoal': { soma: 0, quantidade: 0 }
          };
          
          // Processa todas as avaliações
          resultado.data.forEach((avaliacao: any) => {
            if (avaliacao.categorias) {
              if (typeof avaliacao.categorias.qualidade === 'number') {
                categorias['Qualidade do serviço'].soma += avaliacao.categorias.qualidade;
                categorias['Qualidade do serviço'].quantidade += 1;
              }
              if (typeof avaliacao.categorias.preco === 'number') {
                categorias['Preço'].soma += avaliacao.categorias.preco;
                categorias['Preço'].quantidade += 1;
              }
              if (typeof avaliacao.categorias.pontualidade === 'number') {
                categorias['Pontualidade'].soma += avaliacao.categorias.pontualidade;
                categorias['Pontualidade'].quantidade += 1;
              }
              if (typeof avaliacao.categorias.tratoPessoal === 'number') {
                categorias['Trato Pessoal'].soma += avaliacao.categorias.tratoPessoal;
                categorias['Trato Pessoal'].quantidade += 1;
              }
            }
          });
          
          // Calcula as médias
          const medias: any = {};
          Object.keys(categorias).forEach(categoria => {
            const dados = categorias[categoria];
            if (dados.quantidade > 0) {
              medias[categoria] = dados.soma / dados.quantidade;
            } else {
              medias[categoria] = 0; // Sem avaliações
            }
          });
          
          setAvaliacoesPorCategoria(medias);
        } else {
          // Sem avaliações
          setAvaliacoesPorCategoria({
            'Qualidade do serviço': 0,
            'Preço': 0,
            'Pontualidade': 0,
            'Trato Pessoal': 0
          });
        }
      } catch (error) {
        console.warn('Erro ao buscar avaliações:', error);
        setAvaliacoesPorCategoria({
          'Qualidade do serviço': 0,
          'Preço': 0,
          'Pontualidade': 0,
          'Trato Pessoal': 0
        });
      } finally {
        setCarregandoAvaliacoes(false);
      }
    };

    carregarAvaliacoes();
  }, [profissional.id, buscarAvaliacoesProfissional]);

  // Função auxiliar para renderizar estrelas
  const renderizarEstrelas = (nota: number) => {
    const estrelasCheias = Math.floor(nota);
    const temMeiaEstrela = nota % 1 >= 0.5;
    
    return (
      <View style={styles.starsContainer}>
        {Array.from({ length: 5 }).map((_, i) => {
          if (i < estrelasCheias) {
            return <Ionicons key={i} name="star" size={16} color="#FFD700" />;
          } else if (i === estrelasCheias && temMeiaEstrela) {
            return <Ionicons key={i} name="star-half" size={16} color="#FFD700" />;
          } else {
            return <Ionicons key={i} name="star-outline" size={16} color="#ddd" />;
          }
        })}
      </View>
    );
  };

  // Função que envia a solicitação de contato para o profissional
  const enviarSolicitacao = async () => {
    // Validação: verifica se o usuário está logado
    if (!user) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Erro', 'Você precisa estar logado para enviar uma solicitação');
      return;
    }

    // Validação: verifica se há mensagem
    if (!mensagem.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Erro', 'Por favor, digite uma mensagem antes de enviar.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Animação visual do botão
    Animated.sequence([
      Animated.timing(buttonScaleAnim, {
        toValue: 0.92,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    setEnviando(true);
    
    try {
      // Busca o telefone e nome do perfil do usuário
      let telefoneUsuario = '';
      let nomeUsuario = user.displayName || 'Usuário';
      try {
        const perfilResult = await buscarPerfilUsuario(user.uid);
        if (perfilResult.success && perfilResult.data) {
          const perfil = perfilResult.data as any;
          telefoneUsuario = perfil.telefone || '';
          nomeUsuario = perfil.nome || user.displayName || 'Usuário';
        }
      } catch {
        console.log('Não foi possível buscar dados do perfil');
      }

      // Prepara os dados da solicitação
      const dadosSolicitacao = {
        usuarioId: user.uid,
        profissionalId: profissional.id,
        nomeUsuario: nomeUsuario,
        telefoneUsuario: telefoneUsuario,
        emailUsuario: user.email || '',
        mensagem: mensagem.trim()
      };

      console.log('📤 Enviando solicitação:', dadosSolicitacao);

      // Cria a solicitação no Firebase
      const resultado = await criarSolicitacao(dadosSolicitacao);
      
      if (resultado.success) {
        Alert.alert(
          'Solicitação Enviada!', 
          'Sua solicitação foi enviada com sucesso. O profissional entrará em contato em breve.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao enviar solicitação');
      }
    } catch {
      Alert.alert('Erro', 'Erro inesperado ao enviar solicitação');
    } finally {
      setEnviando(false);
    }
  };

  const handleInputFocus = () => {
    Animated.timing(inputFocusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleInputBlur = () => {
    Animated.timing(inputFocusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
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
        <Text style={styles.headerTitle}>Solicitar Contato</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Card do profissional */}
          <Animated.View 
            style={[
              styles.card,
              { transform: [{ scale: cardScaleAnim }] }
            ]}
          >
            <Image
              source={profissional.imagem}
              style={styles.image}
            />
            <View style={styles.professionalInfo}>
              <Text style={styles.nome}>{profissional.nome}</Text>
              <Text style={styles.profissao}>{profissional.especialidade}</Text>
              <View style={styles.ratingContainer}>
                <Text style={styles.estrelas}>
                  {Array.from({ length: Math.floor(profissional.nota) }).map((_, i) => '*').join('')}
                  {profissional.nota % 1 >= 0.5 && Math.floor(profissional.nota) < 5 ? '*' : ''}
                </Text>
                <Text style={styles.ratingText}>{profissional.nota.toFixed(1)}</Text>
              </View>
            </View>
          </Animated.View>

          {/* Avaliações */}
          <View style={styles.ratingsSection}>
            <Text style={styles.sectionTitle}>Avaliações</Text>
            <View style={styles.ratingsCard}>
              {carregandoAvaliacoes ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#D97904" />
                  <Text style={styles.loadingText}>Carregando avaliações...</Text>
                </View>
              ) : avaliacoesPorCategoria ? (
                <>
                  <View style={styles.ratingRow}>
                    <Text style={styles.ratingLabel}>Qualidade do serviço</Text>
                    {avaliacoesPorCategoria['Qualidade do serviço'] > 0 
                      ? renderizarEstrelas(avaliacoesPorCategoria['Qualidade do serviço'])
                      : <Text style={styles.noRatingText}>Sem avaliações</Text>
                    }
                  </View>
                  <View style={styles.ratingRow}>
                    <Text style={styles.ratingLabel}>Preço</Text>
                    {avaliacoesPorCategoria['Preço'] > 0 
                      ? renderizarEstrelas(avaliacoesPorCategoria['Preço'])
                      : <Text style={styles.noRatingText}>Sem avaliações</Text>
                    }
                  </View>
                  <View style={styles.ratingRow}>
                    <Text style={styles.ratingLabel}>Pontualidade</Text>
                    {avaliacoesPorCategoria['Pontualidade'] > 0 
                      ? renderizarEstrelas(avaliacoesPorCategoria['Pontualidade'])
                      : <Text style={styles.noRatingText}>Sem avaliações</Text>
                    }
                  </View>
                  <View style={styles.ratingRow}>
                    <Text style={styles.ratingLabel}>Trato Pessoal</Text>
                    {avaliacoesPorCategoria['Trato Pessoal'] > 0 
                      ? renderizarEstrelas(avaliacoesPorCategoria['Trato Pessoal'])
                      : <Text style={styles.noRatingText}>Sem avaliações</Text>
                    }
                  </View>
                </>
              ) : (
                <Text style={styles.noRatingText}>Sem avaliações disponíveis</Text>
              )}
            </View>
          </View>

          {/* Campo de mensagem */}
          <View style={styles.messageSection}>
            <Text style={styles.sectionTitle}>Sua Mensagem</Text>
            <Animated.View
              style={[
                styles.inputContainer,
                {
                  borderColor: inputFocusAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#e9ecef', '#D97904'],
                  }),
                  shadowOpacity: inputFocusAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.05, 0.15],
                  }),
                }
              ]}
            >
              <TextInput
                placeholder="Digite sua mensagem..."
                style={styles.input}
                multiline
                numberOfLines={4}
                value={mensagem}
                onChangeText={setMensagem}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                placeholderTextColor="#999"
              />
            </Animated.View>
          </View>

          {/* Botões */}
          <Animated.View style={{ transform: [{ scale: buttonScaleAnim }] }}>
            <TouchableOpacity 
              style={[styles.botaoPrincipal, enviando && styles.botaoDesabilitado]} 
              onPress={enviarSolicitacao}
              disabled={enviando}
            >
              {enviando ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.botaoTexto}>Solicitar Contato</Text>
              )}
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={styles.botaoAgendar}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (!user) {
                Alert.alert('Aviso', 'Você precisa estar logado para agendar um serviço');
                return;
              }
              router.push({
                pathname: '/ClientBookingScreen',
                params: {
                  profissionalId: profissional.id,
                  profissionalNome: profissional.nome,
                },
              });
            }}
          >
            <Ionicons name="calendar-outline" size={18} color="#fff" />
            <Text style={styles.botaoTextoAgendar}>Agendar Serviço</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoDenunciar}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              if (!user) {
                Alert.alert('Aviso', 'Você precisa estar logado para denunciar um profissional');
                return;
              }
              router.push({
                pathname: '/ReportProfessionalScreen',
                params: {
                  profissionalId: profissional.id,
                  profissionalNome: profissional.nome,
                },
              });
            }}
          >
            <Ionicons name="flag-outline" size={18} color="#dc3545" />
            <Text style={styles.botaoTextoDenunciar}>Denunciar Profissional</Text>
          </TouchableOpacity>

          <Text style={styles.ouTexto}>OU</Text>

          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/HomeScreen');
            }}
          >
            <Text style={styles.botaoTextoSecundario}>Contratar Outro Profissional</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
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
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 12,
    color: '#fff',
  },
  scrollContent: { 
    padding: 20,
    paddingBottom: 40,
  },
  contentContainer: {
    flex: 1,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 25,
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
    borderWidth: 3,
    borderColor: '#D97904',
  },
  professionalInfo: {
    marginLeft: 15,
    flex: 1,
  },
  nome: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#333',
    marginBottom: 4,
  },
  profissao: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  estrelas: {
    fontSize: 16,
    color: '#FFD700',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  ratingsSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  ratingsCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  ratingLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  stars: {
    fontSize: 16,
    color: '#FFD700',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  noRatingText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  messageSection: {
    marginBottom: 25,
  },
  inputContainer: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 2.5,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  input: {
    height: 120,
    padding: 16,
    textAlignVertical: 'top',
    fontSize: 16,
    color: '#333',
  },
  botaoPrincipal: {
    backgroundColor: '#D97904',
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  botaoTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  botaoAgendar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28a745',
    paddingVertical: 18,
    borderRadius: 20,
    marginBottom: 15,
    gap: 8,
    shadowColor: '#28a745',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  botaoTextoAgendar: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  botaoDenunciar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2.5,
    borderColor: '#dc3545',
    paddingVertical: 16,
    borderRadius: 18,
    marginBottom: 15,
    gap: 8,
    shadowColor: '#dc3545',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  botaoTextoDenunciar: {
    color: '#dc3545',
    fontWeight: '600',
    fontSize: 14,
  },
  ouTexto: {
    textAlign: 'center',
    marginVertical: 20,
    color: '#999',
    fontSize: 14,
    fontWeight: '500',
  },
  botaoSecundario: {
    borderColor: '#D97904',
    borderWidth: 2,
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  botaoTextoSecundario: {
    color: '#D97904',
    fontWeight: 'bold',
    fontSize: 16,
  },
  botaoDesabilitado: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
});
