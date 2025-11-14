import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

type StatusServico = 'aprovado' | 'rejeitado' | 'pendente';

interface ServicoPrestado {
  id: number;
  nome: string;
  avaliacoes: number;
  rating: number;
  status: StatusServico;
  imagem: any;
}

interface ServicoSolicitado {
  id: number;
  profissional: string;
  especialidade: string;
  data: string;
  status: StatusServico;
  imagem: any;
}

const servicosPrestadosMock: ServicoPrestado[] = [
  {
    id: 1,
    nome: 'Edenilson',
    avaliacoes: 5,
    rating: 4,
    status: 'aprovado',
    imagem: require('../assets/eletricista1.jpg'),
  },
  {
    id: 2,
    nome: 'Gleideson',
    avaliacoes: 5,
    rating: 4,
    status: 'rejeitado',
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
  {
    id: 4,
    nome: 'Tatiane Souza',
    avaliacoes: 8,
    rating: 5,
    status: 'aprovado',
    imagem: require('../assets/eletricista4.jpg'),
  },
];

const servicosSolicitadosMock: ServicoSolicitado[] = [
  {
    id: 101,
    profissional: 'Gilmar Antônio',
    especialidade: 'Calheiro',
    data: '02 nov 2025',
    status: 'aprovado',
    imagem: require('../assets/calheiro.jpg'),
  },
  {
    id: 102,
    profissional: 'Mario Mario',
    especialidade: 'Encanador',
    data: '28 out 2025',
    status: 'pendente',
    imagem: require('../assets/mario.jpg'),
  },
  {
    id: 103,
    profissional: 'Gilmar Antônio',
    especialidade: 'Calheiro',
    data: '15 out 2025',
    status: 'rejeitado',
    imagem: require('../assets/calheiro.jpg'),
  },
];

export default function HistoryScreen() {
  const router = useRouter();
  const [abaAtiva, setAbaAtiva] = useState<'prestados' | 'solicitados'>('prestados');
  const [servicosPrestados] = useState<ServicoPrestado[]>(servicosPrestadosMock);
  const [servicosSolicitados] = useState<ServicoSolicitado[]>(servicosSolicitadosMock);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const cardAnimations = useRef<{ [key: number]: Animated.Value }>({}).current;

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

    [...servicosPrestados, ...servicosSolicitados].forEach((servico, index) => {
      const anim = new Animated.Value(0);
      cardAnimations[servico.id] = anim;
      Animated.timing(anim, {
        toValue: 1,
        duration: 400,
        delay: index * 120,
        useNativeDriver: true,
      }).start();
    });
  }, [fadeAnim, slideAnim, cardAnimations, servicosPrestados, servicosSolicitados]);

  const separarServicosPrestados = useMemo(() => {
    return {
      aprovado: servicosPrestados.filter((servico) => servico.status === 'aprovado'),
      pendente: servicosPrestados.filter((servico) => servico.status === 'pendente'),
      rejeitado: servicosPrestados.filter((servico) => servico.status === 'rejeitado'),
    };
  }, [servicosPrestados]);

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

  const getTituloStatus = (status: StatusServico) => {
    if (status === 'aprovado') return 'Aprovados';
    if (status === 'rejeitado') return 'Rejeitados';
    return 'Pendentes';
  };

  const getBadgeText = (status: StatusServico) => {
    if (status === 'aprovado') return 'Aprovado';
    if (status === 'rejeitado') return 'Rejeitado';
    return 'Pendente';
  };

  const getBadgeStyle = (status: StatusServico) => {
    if (status === 'aprovado') return [styles.statusBadge, styles.badgeAprovado];
    if (status === 'rejeitado') return [styles.statusBadge, styles.badgeRejeitado];
    return [styles.statusBadge, styles.badgePendente];
  };

  const getCardStyle = (status: StatusServico) => {
    if (status === 'aprovado') return styles.cardAprovado;
    if (status === 'rejeitado') return styles.cardRejeitado;
    return styles.cardPendente;
  };

  const getTextColor = (status: StatusServico) => {
    if (status === 'rejeitado') return styles.textLight;
    return styles.textDark;
  };

  const getDotStyle = (status: StatusServico) => {
    if (status === 'aprovado') return styles.dotAprovado;
    if (status === 'rejeitado') return styles.dotRejeitado;
    return styles.dotPendente;
  };

  const renderServicoPrestado = (servico: ServicoPrestado) => {
    const anim = cardAnimations[servico.id] ?? new Animated.Value(1);

    return (
      <Animated.View
        style={[
          styles.card,
          getCardStyle(servico.status),
          {
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Image source={servico.imagem} style={styles.profileImage} />
        
        <View style={styles.cardContent}>
          <View style={styles.infoSection}>
            <Text style={[styles.nome, getTextColor(servico.status)]}>{servico.nome}</Text>
            
            <View style={styles.avaliacoesContainer}>
              <View style={[styles.avaliacoesDot, getDotStyle(servico.status)]} />
              <Text style={[styles.avaliacoesText, getTextColor(servico.status)]}>
                {servico.avaliacoes} avaliações
              </Text>
            </View>
            
            <View style={styles.starsContainer}>
              {renderStars(servico.rating)}
            </View>
          </View>
          
          <View style={styles.buttonsContainer}>
            <View style={getBadgeStyle(servico.status)}>
              <Ionicons name="checkmark-circle" size={16} color="#fff" />
              <Text style={styles.badgeText}>{getBadgeText(servico.status)}</Text>
            </View>
            
            <TouchableOpacity style={styles.secondaryButton}>
              <Ionicons name="information-circle-outline" size={18} color="#D97904" />
              <Text style={styles.secondaryButtonText}>Detalhes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderServicoSolicitado = (servico: ServicoSolicitado) => {
    const anim = cardAnimations[servico.id] ?? new Animated.Value(1);

    return (
      <Animated.View
        style={[
          styles.cardSolicitado,
          {
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Image source={servico.imagem} style={styles.solicitadoImage} />

        <View style={styles.solicitadoInfo}>
          <Text style={styles.solicitadoProfissional}>{servico.profissional}</Text>
          <Text style={styles.solicitadoEspecialidade}>{servico.especialidade}</Text>
          <Text style={styles.solicitadoData}>{servico.data}</Text>
        </View>

        <View style={getBadgeStyle(servico.status)}>
          <Ionicons name="checkmark-circle" size={16} color="#fff" />
          <Text style={styles.badgeText}>{getBadgeText(servico.status)}</Text>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <Animated.View
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity onPress={() => router.push('/HomeScreen')}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Histórico</Text>
        </Animated.View>
      </LinearGradient>

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.tabSelector}>
          <TouchableOpacity
            style={[styles.tabButton, abaAtiva === 'prestados' && styles.tabButtonActive]}
            onPress={() => setAbaAtiva('prestados')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="briefcase-outline"
              size={20}
              color={abaAtiva === 'prestados' ? '#fff' : '#D97904'}
            />
            <Text
              style={[styles.tabButtonText, abaAtiva === 'prestados' && styles.tabButtonTextActive]}
            >
              Serviços Prestados
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, abaAtiva === 'solicitados' && styles.tabButtonActive]}
            onPress={() => setAbaAtiva('solicitados')}
            activeOpacity={0.85}
          >
            <Ionicons
              name="send-outline"
              size={20}
              color={abaAtiva === 'solicitados' ? '#fff' : '#D97904'}
            />
            <Text
              style={[styles.tabButtonText, abaAtiva === 'solicitados' && styles.tabButtonTextActive]}
            >
              Serviços Solicitados
            </Text>
          </TouchableOpacity>
        </View>

        {abaAtiva === 'prestados' ? (
          <ScrollView
            style={styles.scrollWrapper}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {(['aprovado', 'pendente', 'rejeitado'] as StatusServico[]).map((status) => {
              const lista = separarServicosPrestados[status];
              if (!lista.length) {
                return null;
              }

              return (
                <View key={status} style={styles.statusSection}>
                  <Text style={styles.statusTitle}>{getTituloStatus(status)}</Text>
                  {lista.map((servico) => (
                    <View key={servico.id} style={styles.cardWrapper}>
                      {renderServicoPrestado(servico)}
                    </View>
                  ))}
                </View>
              );
            })}
          </ScrollView>
        ) : (
          <ScrollView
            style={styles.scrollWrapper}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {servicosSolicitados.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="leaf-outline" size={42} color="#ccc" />
                <Text style={styles.emptyTitle}>Nenhum serviço solicitado ainda</Text>
                <Text style={styles.emptySubtitle}>
                  Quando você contratar um profissional, ele aparecerá aqui.
                </Text>
              </View>
            ) : (
              servicosSolicitados.map((servico) => (
                <View key={servico.id} style={styles.cardWrapper}>
                  {renderServicoSolicitado(servico)}
                </View>
              ))
            )}
          </ScrollView>
        )}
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
  tabSelector: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 18,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(217, 121, 4, 0.12)',
  },
  tabButtonActive: {
    backgroundColor: '#D97904',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D97904',
  },
  tabButtonTextActive: {
    color: '#fff',
  },
  scrollWrapper: {
    flex: 1,
  },
  listContainer: {
    paddingBottom: 40,
  },
  statusSection: {
    marginBottom: 28,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  cardWrapper: {
    marginBottom: 14,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 18,
    padding: 16,
    alignItems: 'flex-start',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardAprovado: {
    backgroundColor: '#fff',
  },
  cardPendente: {
    backgroundColor: '#fff5d6',
  },
  cardRejeitado: {
    backgroundColor: '#f8d7da',
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 14,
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
    fontWeight: '700',
    marginBottom: 8,
  },
  textDark: {
    color: '#333',
  },
  textLight: {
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
  dotAprovado: {
    backgroundColor: '#28a745',
  },
  dotRejeitado: {
    backgroundColor: '#dc3545',
  },
  dotPendente: {
    backgroundColor: '#d69c2f',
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
    alignItems: 'flex-end',
    gap: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeAprovado: {
    backgroundColor: '#28a745',
  },
  badgeRejeitado: {
    backgroundColor: '#dc3545',
  },
  badgePendente: {
    backgroundColor: '#d69c2f',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  secondaryButtonText: {
    color: '#D97904',
    fontSize: 12,
    fontWeight: '600',
  },
  cardSolicitado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  solicitadoImage: {
    width: 60,
    height: 60,
    borderRadius: 14,
  },
  solicitadoInfo: {
    flex: 1,
  },
  solicitadoProfissional: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  solicitadoEspecialidade: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  solicitadoData: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
