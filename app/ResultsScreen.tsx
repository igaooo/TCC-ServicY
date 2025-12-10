import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useUsuarios, useProfissionais, useAvaliacoes, useSolicitacoes } from '../hooks/useFirebase';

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
  const { verificarSeEhProfissional } = useProfissionais();
  const { buscarAvaliacoesProfissional } = useAvaliacoes();
  const { buscarSolicitacoesProfissional } = useSolicitacoes();
  
  // Estado que armazena o nome do profissional para exibição
  const [nomeProfissional, setNomeProfissional] = useState('Profissional');
  
  // Estado com os dados do dashboard
  const [dadosDashboard, setDadosDashboard] = useState<DashboardData>(DADOS_PADRAO);
  const [carregando, setCarregando] = useState(true);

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

  // Ref para evitar múltiplas execuções
  const carregandoRef = useRef(false);
  const ultimoUserIdCarregadoRef = useRef<string | null>(null);

  // Efeito que carrega os dados reais do dashboard
  useEffect(() => {
    let ativo = true;

    const carregarDashboard = async () => {
      if (!user?.uid) {
        setCarregando(false);
        return;
      }

      // Evita múltiplas execuções para o mesmo usuário
      if (carregandoRef.current || ultimoUserIdCarregadoRef.current === user.uid) {
        return;
      }

      carregandoRef.current = true;
      ultimoUserIdCarregadoRef.current = user.uid;
      setCarregando(true);

      try {
        // 1. Busca o perfil do usuário
        const resultadoPerfil = await buscarPerfilUsuario(user.uid);
        
        if (ativo) {
          if (resultadoPerfil.success && resultadoPerfil.data && 'nome' in resultadoPerfil.data && resultadoPerfil.data.nome) {
            const primeiroNome = String(resultadoPerfil.data.nome).split(' ')[0];
            setNomeProfissional(primeiroNome);
          } else if (user.displayName) {
            const primeiroNome = user.displayName.split(' ')[0];
            setNomeProfissional(primeiroNome);
          }
        }

        // 2. Verifica se é profissional
        const resultadoProfissional = await verificarSeEhProfissional(user.uid);
        
        if (!resultadoProfissional.success || !resultadoProfissional.isProfessional || !resultadoProfissional.profissional) {
          // Se não é profissional, define dados vazios e para o loading
          if (ativo) {
            setDadosDashboard({
              totalServicos: 0,
              servicosMes: 0,
              avaliacaoMedia: 0,
              totalAvaliacoes: 0,
              taxaResposta: 0,
              tempoMedioResposta: '0min',
              metaServicos: {
                atual: 0,
                objetivo: 20
              },
              avaliacoesRecentes: [],
              distribuicaoAvaliacoes: [
                { nota: 5, quantidade: 0 },
                { nota: 4, quantidade: 0 },
                { nota: 3, quantidade: 0 },
                { nota: 2, quantidade: 0 },
                { nota: 1, quantidade: 0 },
              ]
            });
            setCarregando(false);
            carregandoRef.current = false;
          }
          return;
        }

        const profissionalId = resultadoProfissional.profissional.id;

        // 3. Busca todas as solicitações do profissional
        const resultadoSolicitacoes = await buscarSolicitacoesProfissional(profissionalId, false);
        const todasSolicitacoes = resultadoSolicitacoes.success && resultadoSolicitacoes.data ? resultadoSolicitacoes.data : [];
        
        // Calcula serviços do mês atual
        const agora = new Date();
        const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
        const servicosMes = todasSolicitacoes.filter((s: any) => {
          const dataCriacao = s.criadoEm?.toDate ? s.criadoEm.toDate() : new Date(s.criadoEm || 0);
          return dataCriacao >= inicioMes;
        }).length;

        // 4. Busca todas as avaliações do profissional
        const resultadoAvaliacoes = await buscarAvaliacoesProfissional(profissionalId);
        const todasAvaliacoes = resultadoAvaliacoes.success && resultadoAvaliacoes.data ? resultadoAvaliacoes.data : [];

        // Calcula média de avaliações
        let avaliacaoMedia = 0;
        if (todasAvaliacoes.length > 0) {
          const somaNotas = todasAvaliacoes.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
          avaliacaoMedia = somaNotas / todasAvaliacoes.length;
        }

        // Calcula distribuição de avaliações
        const distribuicao: DistribuicaoAvaliacoes[] = [
          { nota: 5, quantidade: 0 },
          { nota: 4, quantidade: 0 },
          { nota: 3, quantidade: 0 },
          { nota: 2, quantidade: 0 },
          { nota: 1, quantidade: 0 },
        ];

        todasAvaliacoes.forEach((av: any) => {
          const notaArredondada = Math.round(av.nota || 0);
          if (notaArredondada >= 1 && notaArredondada <= 5) {
            distribuicao[5 - notaArredondada].quantidade += 1;
          }
        });

        // Busca avaliações recentes (últimas 10) com comentários
        const avaliacoesRecentesFormatadas: AvaliacaoRecente[] = [];
        
        // Limita a busca a no máximo 10 avaliações para evitar muitas chamadas
        if (todasAvaliacoes.length > 0) {
          const avaliacoesComentarios = todasAvaliacoes
            .filter((av: any) => av.comentario && av.comentario.trim())
            .sort((a: any, b: any) => {
              const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
              const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
              return dataB.getTime() - dataA.getTime();
            })
            .slice(0, 10);

          // Busca nomes dos clientes apenas para avaliações com comentários
          for (const avaliacao of avaliacoesComentarios) {
            if (!ativo) break; // Para se o componente foi desmontado
            
            try {
              const perfilResult = await buscarPerfilUsuario(avaliacao.usuarioId);
              const nomeCliente = perfilResult.success && perfilResult.data?.nome 
                ? perfilResult.data.nome 
                : 'Cliente';
              
              const dataCriacao = avaliacao.criadoEm?.toDate ? avaliacao.criadoEm.toDate() : new Date(avaliacao.criadoEm || 0);
              const dataFormatada = dataCriacao.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              });

              avaliacoesRecentesFormatadas.push({
                id: avaliacao.id,
                cliente: nomeCliente,
                nota: avaliacao.nota || 0,
                comentario: avaliacao.comentario || '',
                data: dataFormatada
              });
            } catch (error) {
              console.warn('Erro ao buscar perfil do cliente:', error);
            }
          }

          // Se não houver avaliações com comentários, usa as últimas 3 avaliações
          if (avaliacoesRecentesFormatadas.length === 0) {
            const ultimasAvaliacoes = todasAvaliacoes
              .sort((a: any, b: any) => {
                const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
                const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
                return dataB.getTime() - dataA.getTime();
              })
              .slice(0, 3);

            for (const avaliacao of ultimasAvaliacoes) {
              if (!ativo) break; // Para se o componente foi desmontado
              
              try {
                const perfilResult = await buscarPerfilUsuario(avaliacao.usuarioId);
                const nomeCliente = perfilResult.success && perfilResult.data?.nome 
                  ? perfilResult.data.nome 
                  : 'Cliente';
                
                const dataCriacao = avaliacao.criadoEm?.toDate ? avaliacao.criadoEm.toDate() : new Date(avaliacao.criadoEm || 0);
                const dataFormatada = dataCriacao.toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                });

                avaliacoesRecentesFormatadas.push({
                  id: avaliacao.id,
                  cliente: nomeCliente,
                  nota: avaliacao.nota || 0,
                  comentario: avaliacao.comentario || 'Avaliação sem comentário',
                  data: dataFormatada
                });
              } catch (error) {
                console.warn('Erro ao buscar perfil do cliente:', error);
              }
            }
          }
        }

        // Calcula taxa de resposta (solicitações aceitas / total)
        const solicitacoesAceitas = todasSolicitacoes.filter((s: any) => s.status === 'aceita' || s.status === 'concluida').length;
        const taxaResposta = todasSolicitacoes.length > 0 
          ? Math.round((solicitacoesAceitas / todasSolicitacoes.length) * 100)
          : 0;

        if (ativo) {
          setDadosDashboard({
            totalServicos: todasSolicitacoes.length,
            servicosMes: servicosMes,
            avaliacaoMedia: avaliacaoMedia,
            totalAvaliacoes: todasAvaliacoes.length,
            taxaResposta: taxaResposta,
            tempoMedioResposta: '1h 20min', // Pode ser calculado no futuro
            metaServicos: {
              atual: servicosMes,
              objetivo: 20
            },
            avaliacoesRecentes: avaliacoesRecentesFormatadas,
            distribuicaoAvaliacoes: distribuicao
          });
          setCarregando(false);
          carregandoRef.current = false;
        }
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        if (ativo) {
          // Em caso de erro, define dados vazios
          setDadosDashboard({
            totalServicos: 0,
            servicosMes: 0,
            avaliacaoMedia: 0,
            totalAvaliacoes: 0,
            taxaResposta: 0,
            tempoMedioResposta: '0min',
            metaServicos: {
              atual: 0,
              objetivo: 20
            },
            avaliacoesRecentes: [],
            distribuicaoAvaliacoes: [
              { nota: 5, quantidade: 0 },
              { nota: 4, quantidade: 0 },
              { nota: 3, quantidade: 0 },
              { nota: 2, quantidade: 0 },
              { nota: 1, quantidade: 0 },
            ]
          });
          setCarregando(false);
          carregandoRef.current = false;
        }
      }
    };

    carregarDashboard();

    // Cleanup para evitar atualização de estado após desmontagem
    return () => {
      ativo = false;
    };
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps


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
          {carregando ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#D97904" />
              <Text style={styles.loadingText}>Carregando dados...</Text>
            </View>
          ) : (
            <>
              <View style={styles.resumeCards}>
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
            </>
          )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

