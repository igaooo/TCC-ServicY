import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useUsuarios } from '../hooks/useFirebase';

// Interface que define a estrutura de uma avaliação recente recebida
interface AvaliacaoRecente {
  id: string;
  cliente: string;
  nota: number;
  comentario: string;
  data: string;
}

// Interface que define a distribuição de avaliações por nota
interface DistribuicaoAvaliacoes {
  nota: number;
  quantidade: number;
}

// Interface principal que contém todos os dados do dashboard de resultados
interface DashboardData {
  totalServicos: number;
  servicosMes: number;
  avaliacaoMedia: number;
  totalAvaliacoes: number;
  taxaResposta: number;
  tempoMedioResposta: string;
  metaServicos: {
    atual: number;
    objetivo: number;
  };
  avaliacoesRecentes: AvaliacaoRecente[];
  distribuicaoAvaliacoes: DistribuicaoAvaliacoes[];
}

const DADOS_PADRAO: DashboardData = {
  totalServicos: 48,
  servicosMes: 6,
  avaliacaoMedia: 4.7,
  totalAvaliacoes: 42,
  taxaResposta: 92,
  tempoMedioResposta: '1h 20min',
  metaServicos: {
    atual: 12,
    objetivo: 20,
  },
  avaliacoesRecentes: [
    {
      id: '1',
      cliente: 'Maria Souza',
      nota: 5,
      comentario: 'Excelente atendimento! Entregou tudo no prazo combinado.',
      data: '02 nov 2025',
    },
    {
      id: '2',
      cliente: 'João Ferreira',
      nota: 4,
      comentario: 'Serviço muito bom, apenas um pequeno atraso na chegada.',
      data: '28 out 2025',
    },
    {
      id: '3',
      cliente: 'Ana Paula',
      nota: 5,
      comentario: 'Muito atencioso e cuidadoso com os detalhes. Recomendo!',
      data: '21 out 2025',
    },
  ],
  distribuicaoAvaliacoes: [
    { nota: 5, quantidade: 26 },
    { nota: 4, quantidade: 12 },
    { nota: 3, quantidade: 3 },
    { nota: 2, quantidade: 1 },
    { nota: 1, quantidade: 0 },
  ],
};

// Componente principal da tela de resultados
// Exibe o desempenho geral do profissional com métricas e avaliações
export default function ResultsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarPerfilUsuario } = useUsuarios();
  
  // Estado que armazena o nome do profissional para exibição
  const [nomeProfissional, setNomeProfissional] = useState('Profissional');
  
  // Estado com os dados do dashboard (dados mockados)
  const [dadosDashboard] = useState<DashboardData>(DADOS_PADRAO);

  // Referências para animações de fade e slide
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Efeito que executa animações de entrada ao montar o componente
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
  }, [fadeAnim, slideAnim]);

  // Efeito que carrega o perfil do usuário e extrai o primeiro nome
  useEffect(() => {
    let ativo = true;

    const carregarPerfil = async () => {
      if (!user) {
        setNomeProfissional('Profissional');
        return;
      }

      try {
        // Busca o perfil do usuário no Firestore
        const resultado = await buscarPerfilUsuario(user.uid);

        // Verifica se o componente ainda está montado antes de atualizar o estado
        if (!ativo) {
          return;
        }

        // Extrai o primeiro nome do perfil ou do displayName
        if (resultado.success && resultado.data && 'nome' in resultado.data && resultado.data.nome) {
          const primeiroNome = String(resultado.data.nome).split(' ')[0];
          setNomeProfissional(primeiroNome);
        } else if (user.displayName) {
          const primeiroNome = user.displayName.split(' ')[0];
          setNomeProfissional(primeiroNome);
        }
      } catch (error) {
        console.warn('Não foi possível carregar o perfil do profissional:', error);
        if (!ativo) {
          return;
        }
        // Fallback para displayName em caso de erro
        if (user?.displayName) {
          const primeiroNome = user.displayName.split(' ')[0];
          setNomeProfissional(primeiroNome);
        }
      }
    };

    carregarPerfil();

    // Cleanup para evitar atualização de estado após desmontagem
    return () => {
      ativo = false;
    };
  }, [user, buscarPerfilUsuario]);

  // Calcula o percentual de conclusão da meta de serviços
  const percentualMeta = useMemo(() => {
    if (!dadosDashboard.metaServicos.objetivo) {
      return 0;
    }
    // Limita a 100% máximo e arredonda
    return Math.min(
      100,
      Math.round(
        (dadosDashboard.metaServicos.atual / dadosDashboard.metaServicos.objetivo) * 100,
      ),
    );
  }, [dadosDashboard.metaServicos]);

  // Calcula o total de avaliações distribuídas (soma de todas as quantidades)
  const totalDistribuido = useMemo(
    () =>
      dadosDashboard.distribuicaoAvaliacoes.reduce(
        (acc, item) => acc + item.quantidade,
        0,
      ),
    [dadosDashboard.distribuicaoAvaliacoes],
  );

  // Função auxiliar que retorna o ícone de estrela baseado no índice e nota
  const renderEstrela = (index: number, nota: number) => {
    return index < nota ? 'star' : 'star-outline';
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
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>Resultados</Text>
            <Text style={styles.headerSubtitle}>
              Desempenho geral de {nomeProfissional}
            </Text>
          </View>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="stats-chart" size={32} color="#fff" />
          </View>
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
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.resumeCards}>
            <View style={[styles.resumeCard, styles.highlightCard]}>
              <View style={styles.resumeCardHeader}>
                <View style={[styles.iconBadge, styles.iconBadgePrimary]}>
                  <Ionicons name="briefcase-outline" size={20} color="#fff" />
                </View>
                <Text style={styles.resumeLabel}>Serviços concluídos</Text>
              </View>
              <Text style={styles.resumeValue}>{dadosDashboard.totalServicos}</Text>
              <Text style={styles.resumeCaption}>
                +{dadosDashboard.servicosMes} neste mês
              </Text>
            </View>

            <View style={styles.resumeCard}>
              <View style={styles.resumeCardHeader}>
                <View style={[styles.iconBadge, styles.iconBadgeSecondary]}>
                  <Ionicons name="star" size={20} color="#fff" />
                </View>
                <Text style={styles.resumeLabel}>Avaliação média</Text>
              </View>
              <Text style={styles.resumeValue}>{dadosDashboard.avaliacaoMedia.toFixed(1)}</Text>
              <Text style={styles.resumeCaption}>
                {dadosDashboard.totalAvaliacoes} avaliações recebidas
              </Text>
            </View>

            <View style={styles.resumeCard}>
              <View style={styles.resumeCardHeader}>
                <View style={[styles.iconBadge, styles.iconBadgeNeutral]}>
                  <Ionicons name="time-outline" size={20} color="#fff" />
                </View>
                <Text style={styles.resumeLabel}>Tempo de resposta</Text>
              </View>
              <Text style={styles.resumeValue}>{dadosDashboard.tempoMedioResposta}</Text>
              <Text style={styles.resumeCaption}>
                Taxa de resposta {dadosDashboard.taxaResposta}%
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Progresso de metas</Text>
              <Text style={styles.sectionSubtitle}>
                Você concluiu {dadosDashboard.metaServicos.atual} de{' '}
                {dadosDashboard.metaServicos.objetivo} serviços planejados
              </Text>
            </View>

            <View style={styles.metaCard}>
              <View style={styles.metaHeader}>
                <Ionicons name="trophy-outline" size={22} color="#D97904" />
                <Text style={styles.metaTitle}>Meta mensal de serviços</Text>
              </View>
              <View style={styles.metaValues}>
                <Text style={styles.metaValue}>{percentualMeta}%</Text>
                <Text style={styles.metaHelper}>Meta alcançada</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${percentualMeta}%` }]} />
              </View>
              <View style={styles.metaFooter}>
                <Text style={styles.metaDetail}>
                  Faltam {Math.max(dadosDashboard.metaServicos.objetivo - dadosDashboard.metaServicos.atual, 0)} serviços
                </Text>
                <Text style={styles.metaDetail}>Objetivo: {dadosDashboard.metaServicos.objetivo}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Distribuição de avaliações</Text>
              <Text style={styles.sectionSubtitle}>
                Acompanhe os feedbacks recebidos pelos clientes
              </Text>
            </View>

            <View style={styles.ratingDistribution}>
              {dadosDashboard.distribuicaoAvaliacoes.map((item) => {
                const percentual = totalDistribuido
                  ? Math.round((item.quantidade / totalDistribuido) * 100)
                  : 0;

                return (
                  <View key={item.nota} style={styles.ratingRow}>
                    <View style={styles.ratingLabelWrapper}>
                      <Text style={styles.ratingLabel}>{item.nota} estrelas</Text>
                      <View style={styles.ratingStars}>
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Ionicons
                            key={index}
                            name={renderEstrela(index, item.nota)}
                            size={12}
                            color="#FFD700"
                          />
                        ))}
                      </View>
                    </View>
                    <View style={styles.ratingBar}>
                      <View
                        style={[
                          styles.ratingFill,
                          { width: `${percentual}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.ratingCount}>{item.quantidade}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Avaliações recentes</Text>
              <Text style={styles.sectionSubtitle}>
                Últimos depoimentos recebidos na plataforma
              </Text>
            </View>

            <View style={styles.reviewsList}>
              {dadosDashboard.avaliacoesRecentes.map((avaliacao) => (
                <View key={avaliacao.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View>
                      <Text style={styles.reviewClient}>{avaliacao.cliente}</Text>
                      <Text style={styles.reviewDate}>{avaliacao.data}</Text>
                    </View>
                    <View style={styles.reviewRating}>
                      <Ionicons name="star" size={16} color="#FFD700" />
                      <Text style={styles.reviewRatingText}>{avaliacao.nota.toFixed(1)}</Text>
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{avaliacao.comentario}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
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
    paddingBottom: 24,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTexts: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 6,
  },
  headerIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  resumeCards: {
    flexDirection: 'column',
    gap: 16,
  },
  resumeCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  highlightCard: {
    backgroundColor: '#D97904',
    borderWidth: 0,
  },
  resumeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconBadgePrimary: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  iconBadgeSecondary: {
    backgroundColor: '#D97904',
  },
  iconBadgeNeutral: {
    backgroundColor: '#4c4c4c',
  },
  resumeLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  resumeValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#D97904',
  },
  resumeCaption: {
    marginTop: 6,
    fontSize: 13,
    color: '#666',
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  metaCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  metaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  metaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  metaValues: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 12,
  },
  metaValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#D97904',
  },
  metaHelper: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D97904',
    borderRadius: 8,
  },
  metaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaDetail: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  ratingDistribution: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: 14,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingLabelWrapper: {
    minWidth: 90,
  },
  ratingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 4,
  },
  ratingBar: {
    flex: 1,
    height: 10,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    overflow: 'hidden',
  },
  ratingFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#D97904',
  },
  ratingCount: {
    minWidth: 28,
    textAlign: 'right',
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  reviewsList: {
    gap: 16,
  },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reviewClient: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(217, 121, 4, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  reviewRatingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D97904',
  },
  reviewComment: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
});

