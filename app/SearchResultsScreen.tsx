import { AntDesign, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const profissionais = [
  {
    id: 1,
    nome: 'Valmir Correia',
    experiencia: '7 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista1.jpg'),
    avaliacao: '87%',
    avaliacoes: '69 Avaliações',
    nota: 4,
    favorito: true,
  },
  {
    id: 2,
    nome: 'Gilberto Lopes',
    experiencia: '9 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista2.jpg'),
    avaliacao: '74%',
    avaliacoes: '78 Avaliações',
    nota: 4,
    favorito: false,
  },
  {
    id: 3,
    nome: 'Jadir Silva',
    experiencia: '5 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista3.jpg'),
    avaliacao: '59%',
    avaliacoes: '86 Avaliações',
    nota: 3,
    favorito: true,
  },
  {
    id: 4,
    nome: 'Eugênio Alves',
    experiencia: '6 anos de experiência',
    especialidade: 'Eletricista',
    imagem: require('../assets/eletricista4.jpg'),
    avaliacao: '65%',
    avaliacoes: '92 Avaliações',
    nota: 5,
    favorito: false,
  },
];

export default function SearchResultsScreen() {
  const [busca, setBusca] = useState('Eletricista');
  const [favoritos, setFavoritos] = useState<number[]>([1, 3]); // IDs dos favoritos
  // Estados preparados para Firebase
  // const [filtros, setFiltros] = useState({
  //   ordenacao: 'relevancia', // relevancia, avaliacao, preco
  //   disponibilidade: 'todos', // todos, disponivel, ocupado
  // });
  const router = useRouter();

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
    profissionais.forEach((prof, index) => {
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
  }, [fadeAnim, slideAnim, cardAnimations]);

  const toggleFavorito = (id: number) => {
    // Animação do coração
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

    setFavoritos(prev => 
      prev.includes(id) 
        ? prev.filter(favId => favId !== id)
        : [...prev, id]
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

  const handleContratar = (item: any) => {
    // Animação do botão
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
      router.push({
        pathname: '/ContactRequestScreen',
        params: { profissionalId: item.id.toString() },
      });
    });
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
          <Text style={styles.resultsCount}>{profissionais.length} profissionais encontrados</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity style={styles.filterButton}>
              <Ionicons name="options-outline" size={16} color="#D97904" />
              <Text style={styles.filterText}>Filtros</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.filterButton}>
              <Ionicons name="swap-vertical-outline" size={16} color="#D97904" />
              <Text style={styles.filterText}>Ordenar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      <FlatList
        data={profissionais}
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
                  <AntDesign
                    name={favoritos.includes(item.id) ? 'heart' : 'hearto'}
                    size={22}
                    color={favoritos.includes(item.id) ? '#ff4444' : '#ccc'}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.especialidade}>{item.especialidade}</Text>
              <Text style={styles.experiencia}>{item.experiencia}</Text>
              <View style={styles.ratingRow}>
                <View style={styles.ratingItem}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.ratingText}>{item.avaliacao}</Text>
                </View>
                <View style={styles.ratingItem}>
                  <Ionicons name="people" size={14} color="#666" />
                  <Text style={styles.ratingText}>{item.avaliacoes}</Text>
                </View>
              </View>
              <View style={styles.bottomRow}>
                <View style={styles.stars}>
                  {Array.from({ length: item.nota }).map((_, i) => (
                    <Ionicons key={i} name="star" size={14} color="#FFD700" />
                  ))}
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
    paddingVertical: 20,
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
    marginBottom: 15,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D97904',
  },
  filterText: {
    fontSize: 12,
    color: '#D97904',
    fontWeight: '600',
    marginLeft: 4,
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
});
