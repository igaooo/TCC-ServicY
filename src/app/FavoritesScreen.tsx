import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useFavoritos } from '../hooks/useFirebase';
import * as Haptics from 'expo-haptics';

export default function FavoritesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarFavoritosComProfissionais, desfavoritarProfissional } = useFavoritos();

  const [favoritos, setFavoritos] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const carregandoRef = useRef(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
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

    // Animações escalonadas para os cards
    favoritos.forEach((item, index) => {
      if (!cardAnimations[item.favoritoId]) {
        cardAnimations[item.favoritoId] = new Animated.Value(0);
      }
      Animated.timing(cardAnimations[item.favoritoId], {
        toValue: 1,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    });
  }, [favoritos.length]);

  useEffect(() => {
    const carregarFavoritos = async () => {
      if (!user?.uid) {
        setCarregando(false);
        return;
      }

      if (carregandoRef.current) return;
      carregandoRef.current = true;
      setCarregando(true);

      try {
        const resultado = await buscarFavoritosComProfissionais(user.uid);
        if (resultado.success && resultado.data) {
          setFavoritos(resultado.data);
        } else {
          setFavoritos([]);
        }
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
        setFavoritos([]);
      } finally {
        carregandoRef.current = false;
        setCarregando(false);
        setRefreshing(false);
      }
    };

    carregarFavoritos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const handleRefresh = async () => {
    if (!user?.uid) return;
    
    if (carregandoRef.current) return;
    carregandoRef.current = true;
    setRefreshing(true);

    try {
      const resultado = await buscarFavoritosComProfissionais(user.uid);
      if (resultado.success && resultado.data) {
        setFavoritos(resultado.data);
      } else {
        setFavoritos([]);
      }
    } catch (error) {
      console.error('Erro ao atualizar favoritos:', error);
    } finally {
      carregandoRef.current = false;
      setRefreshing(false);
    }
  };

  const handleDesfavoritar = async (favoritoId: string, profissionalId: string, profissionalNome: string) => {
    Alert.alert(
      'Remover dos Favoritos',
      `Deseja remover ${profissionalNome} dos seus favoritos?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            if (!user?.uid) return;

            const resultado = await desfavoritarProfissional(user.uid, profissionalId);
            if (resultado.success) {
              setFavoritos(favoritos.filter(fav => fav.favoritoId !== favoritoId));
              Alert.alert('Sucesso', 'Profissional removido dos favoritos');
            } else {
              Alert.alert('Erro', resultado.error || 'Erro ao remover dos favoritos');
            }
          },
        },
      ]
    );
  };

  const handleVerPerfil = (profissional: any) => {
    router.push({
      pathname: '/ContactRequestScreen',
      params: {
        profissionalId: profissional.id,
        nome: profissional.nome,
        especialidade: profissional.especialidade,
        avaliacao: profissional.avaliacaoPercent || `${Math.round((profissional.avaliacao || 0) * 20)}%`,
        nota: profissional.avaliacao?.toString() || '0',
        imagemId: profissional.id,
      },
    });
  };

  const renderFavorito = ({ item, index }: { item: any; index: number }) => {
    const prof = item.profissional;
    if (!prof) return null;

    if (!cardAnimations[item.favoritoId]) {
      cardAnimations[item.favoritoId] = new Animated.Value(0);
    }

    return (
      <Animated.View
        style={[
          styles.favoritoCard,
          {
            opacity: cardAnimations[item.favoritoId] || fadeAnim,
            transform: [
              {
                translateY: (cardAnimations[item.favoritoId] || slideAnim).interpolate({
                  inputRange: [0, 1],
                  outputRange: [30, 0],
                }),
              },
              {
                scale: (cardAnimations[item.favoritoId] || fadeAnim).interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.9, 1],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.favoritoContent}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleVerPerfil(prof);
          }}
          activeOpacity={0.7}
        >
          {prof.imagem ? (
            <Image source={{ uri: prof.imagem }} style={styles.favoritoImage} />
          ) : (
            <View style={styles.favoritoImagePlaceholder}>
              <Ionicons name="person" size={30} color="#ccc" />
            </View>
          )}

          <View style={styles.favoritoInfo}>
            <Text style={styles.favoritoNome} numberOfLines={1}>
              {prof.nome}
            </Text>
            <Text style={styles.favoritoEspecialidade} numberOfLines={1}>
              {prof.especialidade}
            </Text>
            {prof.avaliacao && (
              <View style={styles.favoritoRating}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={styles.favoritoRatingText}>
                  {typeof prof.avaliacao === 'number' ? prof.avaliacao.toFixed(1) : prof.avaliacao}
                </Text>
                {prof.numeroAvaliacoes && (
                  <Text style={styles.favoritoRatingCount}>
                    {' '}({prof.numeroAvaliacoes})
                  </Text>
                )}
              </View>
            )}
            {prof.disponivel !== false && (
              <View style={styles.disponivelBadge}>
                <Text style={styles.disponivelText}>Disponível</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.favoritoRemoveButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              handleDesfavoritar(item.favoritoId, prof.id, prof.nome);
            }}
          >
            <Ionicons name="heart" size={24} color="#ff4444" />
          </TouchableOpacity>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meus Favoritos</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {carregando ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97904" />
          <Text style={styles.loadingText}>Carregando favoritos...</Text>
        </View>
      ) : favoritos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>Você ainda não tem favoritos</Text>
          <Text style={styles.emptySubtext}>
            Toque no ícone de coração nos profissionais para favoritá-los
          </Text>
          <TouchableOpacity
            style={styles.buscarButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/HomeScreen');
            }}
          >
            <Ionicons name="search" size={20} color="#fff" />
            <Text style={styles.buscarButtonText}>Buscar Profissionais</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoritos}
          renderItem={renderFavorito}
          keyExtractor={(item) => item.favoritoId}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#D97904']}
              tintColor="#D97904"
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
    padding: 40,
  },
  emptyText: {
    marginTop: 24,
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 12,
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
  },
  buscarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97904',
    borderRadius: 15,
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 10,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buscarButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listContainer: {
    padding: 20,
    gap: 16,
  },
  favoritoCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#ff4444',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 68, 68, 0.1)',
  },
  favoritoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  favoritoImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#ff4444',
    shadowColor: '#ff4444',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  favoritoImagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#e9ecef',
  },
  favoritoInfo: {
    flex: 1,
  },
  favoritoNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  favoritoEspecialidade: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  favoritoRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  favoritoRatingText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  favoritoRatingCount: {
    fontSize: 14,
    color: '#999',
  },
  disponivelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#d4edda',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#c3e6cb',
  },
  disponivelText: {
    fontSize: 11,
    color: '#155724',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  favoritoRemoveButton: {
    padding: 8,
    marginLeft: 8,
  },
});

