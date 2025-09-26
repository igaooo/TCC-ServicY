import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const [termoPesquisa, setTermoPesquisa] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  // Estados preparados para Firebase
  // const [favoritos, setFavoritos] = useState<number[]>([]);
  // const [categoriasSelecionadas, setCategoriasSelecionadas] = useState<string[]>([]);
  
  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const profileScaleAnim = useRef(new Animated.Value(1)).current;
  const searchScaleAnim = useRef(new Animated.Value(1)).current;
  const cardAnimations = useRef<{ [key: number]: Animated.Value }>({}).current;
  const menuFadeAnim = useRef(new Animated.Value(0)).current;
  const menuScaleAnim = useRef(new Animated.Value(0.8)).current;

  // Dados dos profissionais (serão substituídos por Firebase)
  const profissionaisPopulares = useMemo(() => [
    {
      id: 1,
      nome: 'Gilmar Antônio',
      especialidade: 'Calheiro',
      imagem: require('../assets/calheiro.jpg'),
      avaliacao: 4.5,
    },
    {
      id: 2,
      nome: 'Mario Mario',
      especialidade: 'Encanador',
      imagem: require('../assets/mario.jpg'),
      avaliacao: 4.8,
    },
  ], []);

  const profissionaisImediato = useMemo(() => [
    {
      id: 1,
      nome: 'Valtemir',
      preco: 'R$ 25,00/hora',
      imagem: require('../assets/valtemir.jpg'),
      avaliacao: 3.7,
    },
    {
      id: 2,
      nome: 'Adenilton',
      preco: 'R$ 29,00/hora',
      imagem: require('../assets/adenilton.jpg'),
      avaliacao: 3.2,
    },
    {
      id: 3,
      nome: 'Whellington',
      preco: 'R$ 22,00/hora',
      imagem: require('../assets/whellington.jpg'),
      avaliacao: 2.9,
    },
  ], []);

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

  const buscar = () => {
    // Animação do campo de busca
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

  const handleMenuOption = (option: 'profile' | 'history') => {
    // Fechar menu primeiro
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
      
      // Navegar após fechar o menu
      if (option === 'profile') {
        router.push('/ProfileScreen');
      } else if (option === 'history') {
        router.push('/HistoryScreen');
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

  return (
    <TouchableWithoutFeedback onPress={closeProfileMenu}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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
            <Text style={styles.ola}>Olá, usuário!</Text>
            <Text style={styles.titulo}>Procure seu profissional</Text>
          </View>
          <View style={styles.profileMenuContainer}>
            <TouchableOpacity onPress={handleProfilePress} style={styles.profileButton}>
              <View style={styles.profileContainer}>
                <Animated.View style={{ transform: [{ scale: profileScaleAnim }] }}>
                  <Image
                    source={require('../assets/perfil.jpg')}
                    style={styles.perfil}
                  />
                </Animated.View>
                <View style={styles.profileBadge}>
                  <Ionicons name="person" size={16} color="#D97904" />
                </View>
              </View>
            </TouchableOpacity>

            {/* Menu Dropdown */}
            {showProfileMenu && (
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
              </Animated.View>
            )}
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

      {/* Profissionais diversos */}
      <Text style={styles.secaoTitulo}>Profissionais diversos</Text>
      <FlatList
        data={[1, 2, 3]}
        horizontal
        keyExtractor={(item, index) => index.toString()}
        renderItem={() => (
          <Image source={require('../assets/pro.jpg')} style={styles.diversoImagem} />
        )}
        contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}
        showsHorizontalScrollIndicator={false}
      />
      <FlatList
        data={[1, 2, 3, 4]}
        horizontal
        keyExtractor={(item, index) => index.toString()}
        renderItem={() => (
          <Image source={require('../assets/icon.png')} style={styles.diversoIcone} />
        )}
        contentContainerStyle={{ gap: 20, padding: 16 }}
        showsHorizontalScrollIndicator={false}
      />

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
        <View style={styles.popularHeader}>
          <Text style={styles.secaoTitulo}>Profissionais populares</Text>
          <TouchableOpacity>
            <Text style={styles.verMais}>Ver tudo {'>'}</Text>
          </TouchableOpacity>
        </View>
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
            );
          }}
          contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}
          showsHorizontalScrollIndicator={false}
        />
      </Animated.View>

      {/* Profissionais de imediato */}
      <Text style={styles.secaoTitulo}>Profissionais de imediato</Text>
      <FlatList
        horizontal
        data={profissionaisImediato}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.profCardImediato}>
            <Image source={item.imagem} style={styles.profImageImediato} />
            <Text style={styles.profNome}>{item.nome}</Text>
            <Text style={styles.preco}>{item.preco}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={12} color="#FFD700" />
              <Text style={styles.ratingText}>{item.avaliacao}</Text>
            </View>
          </View>
        )}
        contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}
        showsHorizontalScrollIndicator={false}
      />
    </ScrollView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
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
    zIndex: 10000,
    overflow: 'visible',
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
    position: 'absolute',
    top: 70,
    right: -10,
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
    zIndex: 9999,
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
  perfil: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  profileBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#fff',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#D97904',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 100,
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
  secaoTitulo: {
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 25,
    marginLeft: 20,
    marginBottom: 15,
    color: '#333',
  },
  diversoImagem: {
    width: 100,
    height: 100,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#D97904',
  },
  diversoIcone: {
    width: 45,
    height: 45,
  },
  popularSection: {
    marginTop: 20,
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
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 15,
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
  profImagePop: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#D97904',
    marginBottom: 10,
  },
  profNome: {
    marginBottom: 4,
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },
  profEsp: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  profCardImediato: {
    width: 120,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profImageImediato: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#D97904',
    marginBottom: 8,
  },
  preco: {
    fontSize: 12,
    color: '#D97904',
    fontWeight: '600',
  },
});
