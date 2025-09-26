import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface Professional {
  id: number;
  nome: string;
  avaliacoes: number;
  rating: number;
  status: 'ativo' | 'bloqueado' | 'pendente';
  imagem: any;
}

const profissionais: Professional[] = [
  {
    id: 1,
    nome: 'Edenilson',
    avaliacoes: 5,
    rating: 4,
    status: 'ativo',
    imagem: require('../assets/eletricista1.jpg'),
  },
  {
    id: 2,
    nome: 'Gleideson',
    avaliacoes: 5,
    rating: 4,
    status: 'bloqueado',
    imagem: require('../assets/eletricista2.jpg'),
  },
  {
    id: 3,
    nome: 'Whashinton',
    avaliacoes: 12,
    rating: 3,
    status: 'pendente',
    imagem: require('../assets/eletricista3.jpg'),
  },
];

export default function HistoryScreen() {
  const router = useRouter();
  const [profissionaisData] = useState<Professional[]>(profissionais);
  
  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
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
    profissionaisData.forEach((prof, index) => {
      cardAnimations[prof.id] = new Animated.Value(0);
      Animated.timing(cardAnimations[prof.id], {
        toValue: 1,
        duration: 400,
        delay: index * 150,
        useNativeDriver: true,
      }).start();
    });
  }, [fadeAnim, slideAnim, cardAnimations, profissionaisData]);

  const getCardStyle = (status: string) => {
    switch (status) {
      case 'ativo':
        return styles.cardAtivo;
      case 'bloqueado':
        return styles.cardBloqueado;
      case 'pendente':
        return styles.cardPendente;
      default:
        return styles.cardAtivo;
    }
  };

  const getTextStyle = (status: string) => {
    switch (status) {
      case 'bloqueado':
        return styles.textWhite;
      default:
        return styles.textBlack;
    }
  };

  const getButtonStyle = (status: string) => {
    switch (status) {
      case 'bloqueado':
        return styles.buttonBloqueado;
      case 'pendente':
        return styles.buttonPendente;
      default:
        return styles.buttonAtivo;
    }
  };

  const getButtonText = (status: string) => {
    switch (status) {
      case 'bloqueado':
        return 'Bloqueado';
      case 'pendente':
        return 'Verificar';
      default:
        return 'Avaliar';
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Ionicons
        key={index}
        name={index < rating ? 'star' : 'star-outline'}
        size={16}
        color="#FFD700"
      />
    ));
  };

  const handleAction = (profissional: Professional) => {
    console.log(`Ação para ${profissional.nome}: ${profissional.status}`);
    // Aqui você pode implementar as ações específicas para cada status
  };

  const handleMoreInfo = (profissional: Professional) => {
    console.log(`Mais informações para ${profissional.nome}`);
    // Aqui você pode navegar para uma tela de detalhes
  };

  const renderProfessionalCard = ({ item }: { item: Professional }) => {
    // Garantir que a animação existe
    if (!cardAnimations[item.id]) {
      cardAnimations[item.id] = new Animated.Value(1);
    }

    return (
      <Animated.View
        style={[
          styles.card,
          getCardStyle(item.status),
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
        <Image source={item.imagem} style={styles.profileImage} />
        
        <View style={styles.cardContent}>
          <View style={styles.infoSection}>
            <Text style={[styles.nome, getTextStyle(item.status)]}>
              {item.nome}
            </Text>
            
            <View style={styles.avaliacoesContainer}>
              <View style={[
                styles.avaliacoesDot, 
                item.status === 'bloqueado' ? styles.dotBloqueado : styles.dotAtivo
              ]} />
              <Text style={[
                styles.avaliacoesText, 
                getTextStyle(item.status)
              ]}>
                {item.avaliacoes} Avaliações
              </Text>
            </View>
            
            <View style={styles.starsContainer}>
              {renderStars(item.rating)}
            </View>
          </View>
          
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, getButtonStyle(item.status)]}
              onPress={() => handleAction(item)}
            >
              <Text style={styles.buttonText}>
                {getButtonText(item.status)}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.infoButton, getButtonStyle(item.status)]}
              onPress={() => handleMoreInfo(item)}
            >
              <Text style={styles.buttonText}>
                Mais informações
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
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
          <TouchableOpacity onPress={() => router.push('/HomeScreen')}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Histórico</Text>
        </Animated.View>
      </LinearGradient>

      {/* Lista de Profissionais */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <FlatList
          data={profissionaisData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderProfessionalCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 15,
    padding: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardAtivo: {
    backgroundColor: '#fff',
  },
  cardBloqueado: {
    backgroundColor: '#dc3545',
  },
  cardPendente: {
    backgroundColor: '#ffc107',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoSection: {
    flex: 1,
    marginRight: 12,
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  textBlack: {
    color: '#333',
  },
  textWhite: {
    color: '#fff',
  },
  avaliacoesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avaliacoesDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  dotAtivo: {
    backgroundColor: '#D97904',
  },
  dotBloqueado: {
    backgroundColor: '#fff',
  },
  avaliacoesText: {
    fontSize: 12,
    opacity: 0.8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  buttonsContainer: {
    flexDirection: 'column',
    gap: 6,
    alignItems: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    width: 85,
    alignItems: 'center',
  },
  infoButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    width: 85,
    alignItems: 'center',
  },
  buttonAtivo: {
    backgroundColor: '#D97904',
  },
  buttonBloqueado: {
    backgroundColor: '#8b0000',
  },
  buttonPendente: {
    backgroundColor: '#D97904',
  },
  buttonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
});
