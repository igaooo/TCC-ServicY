/**
 * DashboardScreen - Dashboard para Profissionais
 * 
 * Esta tela exibe métricas e estatísticas detalhadas para profissionais:
 * - Total de serviços (pendentes, aceitos, concluídos)
 * - Serviços do mês atual
 * - Avaliação média e distribuição
 * - Taxa de resposta
 * - Serviços recentes
 * - Gráficos de desempenho
 * 
 * @see hooks/useFirebase.ts para funções de busca de dados
 */

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useUsuarios, useProfissionais, useAvaliacoes, useSolicitacoes } from '../hooks/useFirebase';

const { width: screenWidth } = Dimensions.get('window');

// Funções auxiliares para cálculos de período
const nomesMeses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

// Calcula dados dos últimos 6 meses para gráfico
const calcularEvolucaoMensal = (solicitacoes: any[], avaliacoes: any[]): DadosMensais[] => {
  const agora = new Date();
  const dados: DadosMensais[] = [];
  
  for (let i = 5; i >= 0; i--) {
    const data = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
    const inicioMes = new Date(data.getFullYear(), data.getMonth(), 1);
    const fimMes = new Date(data.getFullYear(), data.getMonth() + 1, 0, 23, 59, 59);
    
    const servicosMes = solicitacoes.filter((s: any) => {
      const dataCriacao = s.criadoEm?.toDate ? s.criadoEm.toDate() : new Date(s.criadoEm || 0);
      return dataCriacao >= inicioMes && dataCriacao <= fimMes;
    }).length;
    
    const avaliacoesMes = avaliacoes.filter((av: any) => {
      const dataCriacao = av.criadoEm?.toDate ? av.criadoEm.toDate() : new Date(av.criadoEm || 0);
      return dataCriacao >= inicioMes && dataCriacao <= fimMes;
    });
    
    let avaliacaoMedia = 0;
    if (avaliacoesMes.length > 0) {
      const somaNotas = avaliacoesMes.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
      avaliacaoMedia = somaNotas / avaliacoesMes.length;
    }
    
    dados.push({
      mes: nomesMeses[data.getMonth()],
      mesNumero: data.getMonth() + 1,
      ano: data.getFullYear(),
      servicos: servicosMes,
      avaliacao: avaliacaoMedia,
    });
  }
  
  return dados;
};

// Calcula comparação baseada no tipo de período
const calcularComparacaoPeriodo = (
  tipo: TipoPeriodo,
  solicitacoes: any[],
  avaliacoes: any[],
  dataInicioCustom?: string,
  dataFimCustom?: string
): ComparacaoPeriodo => {
  const agora = new Date();
  let inicioAtual: Date;
  let fimAtual: Date;
  let inicioAnterior: Date;
  let fimAnterior: Date;
  let labelAtual = '';
  let labelAnterior = '';
  
  if (tipo === 'mensal') {
    inicioAtual = new Date(agora.getFullYear(), agora.getMonth(), 1);
    fimAtual = new Date(agora.getFullYear(), agora.getMonth() + 1, 0, 23, 59, 59);
    inicioAnterior = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
    fimAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0, 23, 59, 59);
    labelAtual = `${nomesMeses[agora.getMonth()]} ${agora.getFullYear()}`;
    labelAnterior = `${nomesMeses[agora.getMonth() - 1] || nomesMeses[11]} ${agora.getMonth() === 0 ? agora.getFullYear() - 1 : agora.getFullYear()}`;
  } else if (tipo === 'trimestral') {
    const trimestreAtual = Math.floor(agora.getMonth() / 3);
    inicioAtual = new Date(agora.getFullYear(), trimestreAtual * 3, 1);
    fimAtual = new Date(agora.getFullYear(), (trimestreAtual + 1) * 3, 0, 23, 59, 59);
    const trimestreAnterior = trimestreAtual === 0 ? 3 : trimestreAtual - 1;
    const anoAnterior = trimestreAtual === 0 ? agora.getFullYear() - 1 : agora.getFullYear();
    inicioAnterior = new Date(anoAnterior, trimestreAnterior * 3, 1);
    fimAnterior = new Date(anoAnterior, (trimestreAnterior + 1) * 3, 0, 23, 59, 59);
    labelAtual = `${trimestreAtual + 1}º Trimestre ${agora.getFullYear()}`;
    labelAnterior = `${trimestreAnterior + 1}º Trimestre ${anoAnterior}`;
  } else if (tipo === 'anual') {
    inicioAtual = new Date(agora.getFullYear(), 0, 1);
    fimAtual = new Date(agora.getFullYear(), 11, 31, 23, 59, 59);
    inicioAnterior = new Date(agora.getFullYear() - 1, 0, 1);
    fimAnterior = new Date(agora.getFullYear() - 1, 11, 31, 23, 59, 59);
    labelAtual = `${agora.getFullYear()}`;
    labelAnterior = `${agora.getFullYear() - 1}`;
  } else { // customizado
    if (dataInicioCustom && dataFimCustom) {
      // Converte formato DD/MM/AAAA para Date
      const parseDate = (dateStr: string): Date => {
        const [dia, mes, ano] = dateStr.split('/').map(Number);
        return new Date(ano, mes - 1, dia);
      };
      
      inicioAtual = parseDate(dataInicioCustom);
      fimAtual = parseDate(dataFimCustom);
      fimAtual.setHours(23, 59, 59);
      const duracao = fimAtual.getTime() - inicioAtual.getTime();
      inicioAnterior = new Date(inicioAtual.getTime() - duracao - 1);
      fimAnterior = new Date(inicioAtual.getTime() - 1);
      labelAtual = `${inicioAtual.toLocaleDateString('pt-BR')} - ${fimAtual.toLocaleDateString('pt-BR')}`;
      labelAnterior = `${inicioAnterior.toLocaleDateString('pt-BR')} - ${fimAnterior.toLocaleDateString('pt-BR')}`;
    } else {
      // Fallback para mensal se não houver datas customizadas
      inicioAtual = new Date(agora.getFullYear(), agora.getMonth(), 1);
      fimAtual = new Date(agora.getFullYear(), agora.getMonth() + 1, 0, 23, 59, 59);
      inicioAnterior = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
      fimAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0, 23, 59, 59);
      labelAtual = `${nomesMeses[agora.getMonth()]} ${agora.getFullYear()}`;
      labelAnterior = `${nomesMeses[agora.getMonth() - 1] || nomesMeses[11]} ${agora.getMonth() === 0 ? agora.getFullYear() - 1 : agora.getFullYear()}`;
    }
  }
  
  // Filtra serviços
  const servicosAtual = solicitacoes.filter((s: any) => {
    const dataCriacao = s.criadoEm?.toDate ? s.criadoEm.toDate() : new Date(s.criadoEm || 0);
    return dataCriacao >= inicioAtual && dataCriacao <= fimAtual;
  }).length;
  
  const servicosAnterior = solicitacoes.filter((s: any) => {
    const dataCriacao = s.criadoEm?.toDate ? s.criadoEm.toDate() : new Date(s.criadoEm || 0);
    return dataCriacao >= inicioAnterior && dataCriacao <= fimAnterior;
  }).length;
  
  // Filtra avaliações
  const avaliacoesAtual = avaliacoes.filter((av: any) => {
    const dataCriacao = av.criadoEm?.toDate ? av.criadoEm.toDate() : new Date(av.criadoEm || 0);
    return dataCriacao >= inicioAtual && dataCriacao <= fimAtual;
  });
  
  const avaliacoesAnterior = avaliacoes.filter((av: any) => {
    const dataCriacao = av.criadoEm?.toDate ? av.criadoEm.toDate() : new Date(av.criadoEm || 0);
    return dataCriacao >= inicioAnterior && dataCriacao <= fimAnterior;
  });
  
  // Calcula médias de avaliação
  let avaliacaoMediaAtual = 0;
  if (avaliacoesAtual.length > 0) {
    const somaNotas = avaliacoesAtual.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
    avaliacaoMediaAtual = somaNotas / avaliacoesAtual.length;
  }
  
  let avaliacaoMediaAnterior = 0;
  if (avaliacoesAnterior.length > 0) {
    const somaNotas = avaliacoesAnterior.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
    avaliacaoMediaAnterior = somaNotas / avaliacoesAnterior.length;
  }
  
  // Calcula variações
  const diferencaServicos = servicosAtual - servicosAnterior;
  const variacaoServicos = servicosAnterior > 0
    ? Math.round((diferencaServicos / servicosAnterior) * 100)
    : (servicosAtual > 0 ? 100 : 0);
  
  const diferencaAvaliacao = avaliacaoMediaAtual - avaliacaoMediaAnterior;
  const variacaoAvaliacao = avaliacaoMediaAnterior > 0
    ? Math.round((diferencaAvaliacao / avaliacaoMediaAnterior) * 100 * 10) / 10
    : (avaliacaoMediaAtual > 0 ? 100 : 0);
  
  return {
    servicos: {
      atual: servicosAtual,
      anterior: servicosAnterior,
      variacao: variacaoServicos,
      diferenca: diferencaServicos,
    },
    avaliacao: {
      atual: avaliacaoMediaAtual,
      anterior: avaliacaoMediaAnterior,
      variacao: variacaoAvaliacao,
      diferenca: diferencaAvaliacao,
    },
    periodo: {
      tipo,
      atual: labelAtual,
      anterior: labelAnterior,
    },
  };
};

// Tipo de período para comparação
type TipoPeriodo = 'mensal' | 'trimestral' | 'anual' | 'customizado';

// Interface para dados mensais (para gráfico)
interface DadosMensais {
  mes: string; // Nome do mês (ex: "Jan", "Fev")
  mesNumero: number; // Número do mês (1-12)
  ano: number;
  servicos: number;
  avaliacao: number;
}

// Interface para comparação de período
interface ComparacaoPeriodo {
  servicos: {
    atual: number;
    anterior: number;
    variacao: number; // percentual
    diferenca: number; // diferença absoluta
  };
  avaliacao: {
    atual: number;
    anterior: number;
    variacao: number; // percentual
    diferenca: number; // diferença absoluta
  };
  periodo: {
    tipo: TipoPeriodo;
    atual: string; // Label do período atual
    anterior: string; // Label do período anterior
  };
}

// Interface para métricas do dashboard
interface DashboardMetrics {
  // Serviços
  totalServicos: number;
  servicosPendentes: number;
  servicosAceitos: number;
  servicosConcluidos: number;
  servicosRecusados: number;
  servicosMes: number;
  
  // Avaliações
  avaliacaoMedia: number;
  totalAvaliacoes: number;
  distribuicaoAvaliacoes: { nota: number; quantidade: number }[];
  
  // Desempenho
  taxaResposta: number; // % de solicitações aceitas
  taxaConclusao: number; // % de serviços concluídos
  
  // Comparação de período
  comparacaoPeriodo: ComparacaoPeriodo;
  
  // Dados para gráfico (últimos 6 meses)
  evolucaoMensal: DadosMensais[];
  
  // Serviços recentes (últimos 5)
  servicosRecentes: Array<{
    id: string;
    clienteNome: string;
    status: string;
    data: string;
    mensagem: string;
  }>;
}

// Componente principal do Dashboard
export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarPerfilUsuario } = useUsuarios();
  const { verificarSeEhProfissional } = useProfissionais();
  const { buscarAvaliacoesProfissional } = useAvaliacoes();
  const { buscarSolicitacoesProfissional } = useSolicitacoes();
  
  // Estados
  const [nomeProfissional, setNomeProfissional] = useState('Profissional');
  const [tipoPeriodo, setTipoPeriodo] = useState<TipoPeriodo>('mensal');
  const [showPeriodoModal, setShowPeriodoModal] = useState(false);
  const [dataInicioCustom, setDataInicioCustom] = useState('');
  const [dataFimCustom, setDataFimCustom] = useState('');
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalServicos: 0,
    servicosPendentes: 0,
    servicosAceitos: 0,
    servicosConcluidos: 0,
    servicosRecusados: 0,
    servicosMes: 0,
    avaliacaoMedia: 0,
    totalAvaliacoes: 0,
    distribuicaoAvaliacoes: [
      { nota: 5, quantidade: 0 },
      { nota: 4, quantidade: 0 },
      { nota: 3, quantidade: 0 },
      { nota: 2, quantidade: 0 },
      { nota: 1, quantidade: 0 },
    ],
    taxaResposta: 0,
    taxaConclusao: 0,
    comparacaoPeriodo: {
      servicos: {
        atual: 0,
        anterior: 0,
        variacao: 0,
        diferenca: 0,
      },
      avaliacao: {
        atual: 0,
        anterior: 0,
        variacao: 0,
        diferenca: 0,
      },
      periodo: {
        tipo: 'mensal',
        atual: '',
        anterior: '',
      },
    },
    evolucaoMensal: [],
    servicosRecentes: [],
  });
  const [carregando, setCarregando] = useState(true);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Refs para evitar múltiplas execuções
  const carregandoRef = useRef(false);
  const ultimoUserIdCarregadoRef = useRef<string | null>(null);

  // Animação de entrada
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

  // Carrega dados do dashboard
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
        // 1. Busca nome do profissional
        const resultadoPerfil = await buscarPerfilUsuario(user.uid);
        if (ativo) {
          if (resultadoPerfil.success && resultadoPerfil.data?.nome) {
            const primeiroNome = String(resultadoPerfil.data.nome).split(' ')[0];
            setNomeProfissional(primeiroNome);
          } else if (user.displayName) {
            setNomeProfissional(user.displayName.split(' ')[0]);
          }
        }

        // 2. Verifica se é profissional
        const resultadoProfissional = await verificarSeEhProfissional(user.uid);
        
        if (!resultadoProfissional.success || !resultadoProfissional.isProfessional || !resultadoProfissional.profissional) {
          if (ativo) {
            setMetrics({
              totalServicos: 0,
              servicosPendentes: 0,
              servicosAceitos: 0,
              servicosConcluidos: 0,
              servicosRecusados: 0,
              servicosMes: 0,
              avaliacaoMedia: 0,
              totalAvaliacoes: 0,
              distribuicaoAvaliacoes: [
                { nota: 5, quantidade: 0 },
                { nota: 4, quantidade: 0 },
                { nota: 3, quantidade: 0 },
                { nota: 2, quantidade: 0 },
                { nota: 1, quantidade: 0 },
              ],
              taxaResposta: 0,
              taxaConclusao: 0,
              comparacaoPeriodo: {
                servicos: {
                  atual: 0,
                  anterior: 0,
                  variacao: 0,
                  diferenca: 0,
                },
                avaliacao: {
                  atual: 0,
                  anterior: 0,
                  variacao: 0,
                  diferenca: 0,
                },
                periodo: {
                  tipo: 'mensal',
                  atual: '',
                  anterior: '',
                },
              },
              evolucaoMensal: [],
              servicosRecentes: [],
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
        
        // Calcula estatísticas de serviços
        const servicosPendentes = todasSolicitacoes.filter((s: any) => s.status === 'pendente').length;
        const servicosAceitos = todasSolicitacoes.filter((s: any) => s.status === 'aceita').length;
        const servicosConcluidos = todasSolicitacoes.filter((s: any) => s.status === 'concluida').length;
        const servicosRecusados = todasSolicitacoes.filter((s: any) => s.status === 'recusada').length;
        
        // Serviços do mês atual e anterior (para comparação)
        const agora = new Date();
        const inicioMesAtual = new Date(agora.getFullYear(), agora.getMonth(), 1);
        const fimMesAtual = new Date(agora.getFullYear(), agora.getMonth() + 1, 0, 23, 59, 59);
        
        // Mês anterior
        const inicioMesAnterior = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
        const fimMesAnterior = new Date(agora.getFullYear(), agora.getMonth(), 0, 23, 59, 59);
        
        const servicosMesAtual = todasSolicitacoes.filter((s: any) => {
          const dataCriacao = s.criadoEm?.toDate ? s.criadoEm.toDate() : new Date(s.criadoEm || 0);
          return dataCriacao >= inicioMesAtual && dataCriacao <= fimMesAtual;
        }).length;
        
        const servicosMesAnterior = todasSolicitacoes.filter((s: any) => {
          const dataCriacao = s.criadoEm?.toDate ? s.criadoEm.toDate() : new Date(s.criadoEm || 0);
          return dataCriacao >= inicioMesAnterior && dataCriacao <= fimMesAnterior;
        }).length;
        
        // Calcula variação de serviços
        const diferencaServicos = servicosMesAtual - servicosMesAnterior;
        const variacaoServicos = servicosMesAnterior > 0
          ? Math.round((diferencaServicos / servicosMesAnterior) * 100)
          : (servicosMesAtual > 0 ? 100 : 0);

        // Taxa de resposta (aceitas / total)
        const taxaResposta = todasSolicitacoes.length > 0
          ? Math.round(((servicosAceitos + servicosConcluidos) / todasSolicitacoes.length) * 100)
          : 0;

        // Taxa de conclusão (concluídos / aceitos)
        const taxaConclusao = (servicosAceitos + servicosConcluidos) > 0
          ? Math.round((servicosConcluidos / (servicosAceitos + servicosConcluidos)) * 100)
          : 0;

        // Busca serviços recentes (últimos 5)
        const servicosRecentesFormatados: DashboardMetrics['servicosRecentes'] = [];
        const servicosRecentesOrdenados = todasSolicitacoes
          .sort((a: any, b: any) => {
            const dataA = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm || 0);
            const dataB = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm || 0);
            return dataB.getTime() - dataA.getTime();
          })
          .slice(0, 5);

        for (const servico of servicosRecentesOrdenados) {
          if (!ativo) break;
          
          try {
            const perfilResult = await buscarPerfilUsuario(servico.usuarioId);
            const nomeCliente = perfilResult.success && perfilResult.data?.nome
              ? perfilResult.data.nome
              : 'Cliente';
            
            const dataCriacao = servico.criadoEm?.toDate ? servico.criadoEm.toDate() : new Date(servico.criadoEm || 0);
            const dataFormatada = dataCriacao.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            });

            servicosRecentesFormatados.push({
              id: servico.id,
              clienteNome: nomeCliente,
              status: servico.status || 'pendente',
              data: dataFormatada,
              mensagem: servico.mensagem || 'Sem mensagem',
            });
          } catch (error) {
            console.warn('Erro ao buscar perfil do cliente:', error);
          }
        }

        // 4. Busca avaliações
        const resultadoAvaliacoes = await buscarAvaliacoesProfissional(profissionalId);
        const todasAvaliacoes = resultadoAvaliacoes.success && resultadoAvaliacoes.data ? resultadoAvaliacoes.data : [];

        // Calcula média de avaliações (geral e por mês)
        let avaliacaoMedia = 0;
        if (todasAvaliacoes.length > 0) {
          const somaNotas = todasAvaliacoes.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
          avaliacaoMedia = somaNotas / todasAvaliacoes.length;
        }
        
        // Avaliações do mês atual
        const avaliacoesMesAtual = todasAvaliacoes.filter((av: any) => {
          const dataCriacao = av.criadoEm?.toDate ? av.criadoEm.toDate() : new Date(av.criadoEm || 0);
          return dataCriacao >= inicioMesAtual && dataCriacao <= fimMesAtual;
        });
        
        let avaliacaoMediaMesAtual = 0;
        if (avaliacoesMesAtual.length > 0) {
          const somaNotasMesAtual = avaliacoesMesAtual.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
          avaliacaoMediaMesAtual = somaNotasMesAtual / avaliacoesMesAtual.length;
        }
        
        // Avaliações do mês anterior
        const avaliacoesMesAnterior = todasAvaliacoes.filter((av: any) => {
          const dataCriacao = av.criadoEm?.toDate ? av.criadoEm.toDate() : new Date(av.criadoEm || 0);
          return dataCriacao >= inicioMesAnterior && dataCriacao <= fimMesAnterior;
        });
        
        let avaliacaoMediaMesAnterior = 0;
        if (avaliacoesMesAnterior.length > 0) {
          const somaNotasMesAnterior = avaliacoesMesAnterior.reduce((acc: number, av: any) => acc + (av.nota || 0), 0);
          avaliacaoMediaMesAnterior = somaNotasMesAnterior / avaliacoesMesAnterior.length;
        }
        
        // Calcula variação de avaliação
        const diferencaAvaliacao = avaliacaoMediaMesAtual - avaliacaoMediaMesAnterior;
        const variacaoAvaliacao = avaliacaoMediaMesAnterior > 0
          ? Math.round((diferencaAvaliacao / avaliacaoMediaMesAnterior) * 100 * 10) / 10 // 1 casa decimal
          : (avaliacaoMediaMesAtual > 0 ? 100 : 0);

        // Calcula distribuição de avaliações
        const distribuicao = [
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

        // Calcula evolução dos últimos 6 meses
        const evolucaoMensal = calcularEvolucaoMensal(todasSolicitacoes, todasAvaliacoes);
        
        // Calcula comparação de período baseado no tipo selecionado
        const comparacaoPeriodo = calcularComparacaoPeriodo(
          tipoPeriodo,
          todasSolicitacoes,
          todasAvaliacoes,
          dataInicioCustom || undefined,
          dataFimCustom || undefined
        );

        if (ativo) {
          setMetrics({
            totalServicos: todasSolicitacoes.length,
            servicosPendentes,
            servicosAceitos,
            servicosConcluidos,
            servicosRecusados,
            servicosMes: servicosMesAtual,
            avaliacaoMedia,
            totalAvaliacoes: todasAvaliacoes.length,
            distribuicaoAvaliacoes: distribuicao,
            taxaResposta,
            taxaConclusao,
            comparacaoPeriodo,
            evolucaoMensal,
            servicosRecentes: servicosRecentesFormatados,
          });
          setCarregando(false);
          carregandoRef.current = false;
        }
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        if (ativo) {
          setCarregando(false);
          carregandoRef.current = false;
        }
      }
    };

    carregarDashboard();

    return () => {
      ativo = false;
    };
  }, [user?.uid, tipoPeriodo, dataInicioCustom, dataFimCustom]); // eslint-disable-line react-hooks/exhaustive-deps

  // Calcula total de avaliações para percentuais
  const totalAvaliacoesDistribuidas = useMemo(
    () => metrics.distribuicaoAvaliacoes.reduce((acc, item) => acc + item.quantidade, 0),
    [metrics.distribuicaoAvaliacoes]
  );

  // Função para obter cor do status
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente': return '#FFA500';
      case 'aceita': return '#28a745';
      case 'concluida': return '#17a2b8';
      case 'recusada': return '#dc3545';
      default: return '#666';
    }
  };

  // Função para formatar status
  const formatStatus = (status: string) => {
    switch (status) {
      case 'pendente': return 'Pendente';
      case 'aceita': return 'Aceita';
      case 'concluida': return 'Concluída';
      case 'recusada': return 'Recusada';
      default: return status;
    }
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
            <Text style={styles.headerTitle}>Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Visão geral de {nomeProfissional}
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
              {/* Botão de Disponibilidade */}
              <TouchableOpacity
                style={styles.availabilityButton}
                onPress={() => router.push('/ProfessionalAvailabilityScreen')}
              >
                <Ionicons name="calendar-outline" size={24} color="#fff" />
                <Text style={styles.availabilityButtonText}>Definir Disponibilidade</Text>
              </TouchableOpacity>

              {/* Cards de Métricas Principais */}
              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: '#D97904' }]}>
                    <Ionicons name="briefcase" size={24} color="#fff" />
                  </View>
                  <Text style={styles.metricValue}>{metrics.totalServicos}</Text>
                  <Text style={styles.metricLabel}>Total de Serviços</Text>
                </View>

                <View style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: '#28a745' }]}>
                    <Ionicons name="checkmark-circle" size={24} color="#fff" />
                  </View>
                  <Text style={styles.metricValue}>{metrics.servicosConcluidos}</Text>
                  <Text style={styles.metricLabel}>Concluídos</Text>
                </View>

                <View style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: '#FFA500' }]}>
                    <Ionicons name="time" size={24} color="#fff" />
                  </View>
                  <Text style={styles.metricValue}>{metrics.servicosPendentes}</Text>
                  <Text style={styles.metricLabel}>Pendentes</Text>
                </View>

                <View style={styles.metricCard}>
                  <View style={[styles.metricIcon, { backgroundColor: '#17a2b8' }]}>
                    <Ionicons name="calendar" size={24} color="#fff" />
                  </View>
                  <Text style={styles.metricValue}>{metrics.servicosMes}</Text>
                  <Text style={styles.metricLabel}>Este Mês</Text>
                </View>
              </View>

              {/* Seletor de Período */}
              <View style={styles.periodSelector}>
                <Text style={styles.periodSelectorLabel}>Período de Comparação:</Text>
                <View style={styles.periodButtons}>
                  <TouchableOpacity
                    style={[styles.periodButton, tipoPeriodo === 'mensal' && styles.periodButtonActive]}
                    onPress={() => setTipoPeriodo('mensal')}
                  >
                    <Text style={[styles.periodButtonText, tipoPeriodo === 'mensal' && styles.periodButtonTextActive]}>
                      Mensal
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.periodButton, tipoPeriodo === 'trimestral' && styles.periodButtonActive]}
                    onPress={() => setTipoPeriodo('trimestral')}
                  >
                    <Text style={[styles.periodButtonText, tipoPeriodo === 'trimestral' && styles.periodButtonTextActive]}>
                      Trimestral
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.periodButton, tipoPeriodo === 'anual' && styles.periodButtonActive]}
                    onPress={() => setTipoPeriodo('anual')}
                  >
                    <Text style={[styles.periodButtonText, tipoPeriodo === 'anual' && styles.periodButtonTextActive]}>
                      Anual
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.periodButton, tipoPeriodo === 'customizado' && styles.periodButtonActive]}
                    onPress={() => setShowPeriodoModal(true)}
                  >
                    <Text style={[styles.periodButtonText, tipoPeriodo === 'customizado' && styles.periodButtonTextActive]}>
                      Customizado
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Card de Comparação de Período */}
              <View style={styles.comparisonCard}>
                <View style={styles.comparisonHeader}>
                  <Ionicons name="trending-up" size={24} color="#D97904" />
                  <Text style={styles.comparisonTitle}>
                    Comparação {metrics.comparacaoPeriodo.periodo.tipo === 'mensal' ? 'Mensal' : 
                                metrics.comparacaoPeriodo.periodo.tipo === 'trimestral' ? 'Trimestral' :
                                metrics.comparacaoPeriodo.periodo.tipo === 'anual' ? 'Anual' : 'Customizada'}
                  </Text>
                </View>

                {/* Comparação de Serviços */}
                <View style={styles.comparisonItem}>
                  <View style={styles.comparisonLabelRow}>
                    <Ionicons name="briefcase" size={18} color="#666" />
                    <Text style={styles.comparisonLabel}>Serviços</Text>
                  </View>
                  <View style={styles.comparisonValues}>
                    <View style={styles.comparisonValueItem}>
                      <Text style={styles.comparisonValue}>{metrics.comparacaoPeriodo.servicos.anterior}</Text>
                      <Text style={styles.comparisonPeriod}>{metrics.comparacaoPeriodo.periodo.anterior}</Text>
                    </View>
                    <Ionicons 
                      name="arrow-forward" 
                      size={20} 
                      color="#999" 
                      style={styles.comparisonArrow}
                    />
                    <View style={styles.comparisonValueItem}>
                      <Text style={styles.comparisonValue}>{metrics.comparacaoPeriodo.servicos.atual}</Text>
                      <Text style={styles.comparisonPeriod}>{metrics.comparacaoPeriodo.periodo.atual}</Text>
                    </View>
                  </View>
                  {metrics.comparacaoPeriodo.servicos.anterior > 0 && (
                    <View style={[
                      styles.comparisonBadge,
                      metrics.comparacaoPeriodo.servicos.variacao >= 0 
                        ? styles.comparisonBadgePositive 
                        : styles.comparisonBadgeNegative
                    ]}>
                      <Ionicons 
                        name={metrics.comparacaoPeriodo.servicos.variacao >= 0 ? "trending-up" : "trending-down"} 
                        size={16} 
                        color="#fff" 
                      />
                      <Text style={styles.comparisonBadgeText}>
                        {metrics.comparacaoPeriodo.servicos.variacao >= 0 ? '+' : ''}
                        {metrics.comparacaoPeriodo.servicos.variacao}% 
                        ({metrics.comparacaoPeriodo.servicos.diferenca >= 0 ? '+' : ''}
                        {metrics.comparacaoPeriodo.servicos.diferenca})
                      </Text>
                    </View>
                  )}
                </View>

                {/* Comparação de Avaliação */}
                {metrics.comparacaoPeriodo.avaliacao.anterior > 0 && (
                  <View style={[styles.comparisonItem, { marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#f0f0f0' }]}>
                    <View style={styles.comparisonLabelRow}>
                      <Ionicons name="star" size={18} color="#666" />
                      <Text style={styles.comparisonLabel}>Avaliação Média</Text>
                    </View>
                    <View style={styles.comparisonValues}>
                      <View style={styles.comparisonValueItem}>
                        <Text style={styles.comparisonValue}>
                          {metrics.comparacaoPeriodo.avaliacao.anterior.toFixed(1)}
                        </Text>
                        <Text style={styles.comparisonPeriod}>{metrics.comparacaoPeriodo.periodo.anterior}</Text>
                      </View>
                      <Ionicons 
                        name="arrow-forward" 
                        size={20} 
                        color="#999" 
                        style={styles.comparisonArrow}
                      />
                      <View style={styles.comparisonValueItem}>
                        <Text style={styles.comparisonValue}>
                          {metrics.comparacaoPeriodo.avaliacao.atual.toFixed(1)}
                        </Text>
                        <Text style={styles.comparisonPeriod}>{metrics.comparacaoPeriodo.periodo.atual}</Text>
                      </View>
                    </View>
                    <View style={[
                      styles.comparisonBadge,
                      metrics.comparacaoPeriodo.avaliacao.variacao >= 0 
                        ? styles.comparisonBadgePositive 
                        : styles.comparisonBadgeNegative
                    ]}>
                      <Ionicons 
                        name={metrics.comparacaoPeriodo.avaliacao.variacao >= 0 ? "trending-up" : "trending-down"} 
                        size={16} 
                        color="#fff" 
                      />
                      <Text style={styles.comparisonBadgeText}>
                        {metrics.comparacaoPeriodo.avaliacao.variacao >= 0 ? '+' : ''}
                        {metrics.comparacaoPeriodo.avaliacao.variacao}% 
                        ({metrics.comparacaoPeriodo.avaliacao.diferenca >= 0 ? '+' : ''}
                        {metrics.comparacaoPeriodo.avaliacao.diferenca.toFixed(1)})
                      </Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Gráfico de Evolução (Últimos 6 Meses) */}
              {metrics.evolucaoMensal.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Evolução dos Últimos 6 Meses</Text>
                  <View style={styles.chartCard}>
                    <View style={styles.chartContainer}>
                      {/* Eixo Y */}
                      <View style={styles.chartYAxis}>
                        {(() => {
                          const maxServicos = Math.max(...metrics.evolucaoMensal.map(d => d.servicos), 1);
                          const maxValue = Math.ceil(maxServicos * 1.2);
                          const steps = 5;
                          const stepValue = maxValue / steps;
                          return Array.from({ length: steps + 1 }).map((_, i) => {
                            const value = Math.round(maxValue - (i * stepValue));
                            return (
                              <Text key={i} style={styles.chartYLabel}>
                                {value}
                              </Text>
                            );
                          });
                        })()}
                      </View>
                      
                      {/* Área do gráfico */}
                      <View style={styles.chartArea}>
                        {/* Linhas de grade */}
                        <View style={styles.chartGrid}>
                          {Array.from({ length: 6 }).map((_, i) => (
                            <View key={i} style={styles.chartGridLine} />
                          ))}
                        </View>
                        
                        {/* Gráfico de linha */}
                        {(() => {
                          const maxServicos = Math.max(...metrics.evolucaoMensal.map(d => d.servicos), 1);
                          const maxValue = Math.ceil(maxServicos * 1.2);
                          const chartHeight = 180;
                          const chartWidth = screenWidth - 100;
                          const pointSpacing = metrics.evolucaoMensal.length > 1 
                            ? chartWidth / (metrics.evolucaoMensal.length - 1) 
                            : 0;
                          
                          const points = metrics.evolucaoMensal.map((d, index) => {
                            const x = index * pointSpacing;
                            const y = chartHeight - (d.servicos / maxValue) * chartHeight;
                            return { x, y, value: d.servicos, mes: d.mes };
                          });
                          
                          return (
                            <>
                              {/* Linha conectando os pontos */}
                              {points.map((point, index) => {
                                if (index === 0) return null;
                                const prevPoint = points[index - 1];
                                const length = Math.sqrt(
                                  Math.pow(point.x - prevPoint.x, 2) + Math.pow(point.y - prevPoint.y, 2)
                                );
                                const angle = Math.atan2(point.y - prevPoint.y, point.x - prevPoint.x) * (180 / Math.PI);
                                
                                return (
                                  <View
                                    key={`line-${index}`}
                                    style={[
                                      styles.chartLineSegment,
                                      {
                                        left: prevPoint.x,
                                        top: prevPoint.y,
                                        width: length,
                                        transform: [{ rotate: `${angle}deg` }],
                                      },
                                    ]}
                                  />
                                );
                              })}
                              
                              {/* Pontos */}
                              {points.map((point, index) => (
                                <View
                                  key={`point-${index}`}
                                  style={[
                                    styles.chartPoint,
                                    {
                                      left: point.x - 6,
                                      top: point.y - 6,
                                    },
                                  ]}
                                >
                                  <View style={styles.chartPointInner} />
                                </View>
                              ))}
                              
                              {/* Labels dos valores */}
                              {points.map((point, index) => (
                                <View
                                  key={`label-${index}`}
                                  style={[
                                    styles.chartValueLabel,
                                    {
                                      left: point.x - 15,
                                      top: point.y - 30,
                                    },
                                  ]}
                                >
                                  <Text style={styles.chartValueLabelText}>{point.value}</Text>
                                </View>
                              ))}
                            </>
                          );
                        })()}
                      </View>
                    </View>
                    
                    {/* Eixo X (meses) */}
                    <View style={styles.chartXAxis}>
                      {metrics.evolucaoMensal.map((d, index) => (
                        <View key={index} style={styles.chartXLabel}>
                          <Text style={styles.chartXLabelText}>{d.mes}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              )}

              {/* Card de Avaliação */}
              <View style={styles.ratingCard}>
                <View style={styles.ratingCardHeader}>
                  <View style={[styles.metricIcon, { backgroundColor: '#FFD700' }]}>
                    <Ionicons name="star" size={24} color="#fff" />
                  </View>
                  <View style={styles.ratingCardInfo}>
                    <Text style={styles.ratingValue}>{metrics.avaliacaoMedia.toFixed(1)}</Text>
                    <Text style={styles.ratingLabel}>Avaliação Média</Text>
                    <Text style={styles.ratingSubtext}>
                      {metrics.totalAvaliacoes} avaliações recebidas
                    </Text>
                  </View>
                </View>
              </View>

              {/* Estatísticas de Desempenho */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Desempenho</Text>
                <View style={styles.performanceCard}>
                  <View style={styles.performanceRow}>
                    <View style={styles.performanceInfo}>
                      <Ionicons name="trending-up" size={20} color="#28a745" />
                      <Text style={styles.performanceLabel}>Taxa de Resposta</Text>
                    </View>
                    <Text style={styles.performanceValue}>{metrics.taxaResposta}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${metrics.taxaResposta}%`, backgroundColor: '#28a745' },
                      ]}
                    />
                  </View>

                  <View style={[styles.performanceRow, { marginTop: 16 }]}>
                    <View style={styles.performanceInfo}>
                      <Ionicons name="checkmark-done" size={20} color="#17a2b8" />
                      <Text style={styles.performanceLabel}>Taxa de Conclusão</Text>
                    </View>
                    <Text style={styles.performanceValue}>{metrics.taxaConclusao}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${metrics.taxaConclusao}%`, backgroundColor: '#17a2b8' },
                      ]}
                    />
                  </View>
                </View>
              </View>

              {/* Distribuição de Avaliações */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Distribuição de Avaliações</Text>
                <View style={styles.distributionCard}>
                  {metrics.distribuicaoAvaliacoes.map((item) => {
                    const percentual = totalAvaliacoesDistribuidas
                      ? Math.round((item.quantidade / totalAvaliacoesDistribuidas) * 100)
                      : 0;

                    return (
                      <View key={item.nota} style={styles.distributionRow}>
                        <View style={styles.distributionLabelWrapper}>
                          <Text style={styles.distributionLabel}>{item.nota} estrelas</Text>
                          <View style={styles.distributionStars}>
                            {Array.from({ length: 5 }).map((_, index) => (
                              <Ionicons
                                key={index}
                                name={index < item.nota ? 'star' : 'star-outline'}
                                size={12}
                                color="#FFD700"
                              />
                            ))}
                          </View>
                        </View>
                        <View style={styles.distributionBar}>
                          <View
                            style={[
                              styles.distributionFill,
                              { width: `${percentual}%` },
                            ]}
                          />
                        </View>
                        <Text style={styles.distributionCount}>{item.quantidade}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Serviços Recentes */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Serviços Recentes</Text>
                {metrics.servicosRecentes.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Ionicons name="document-outline" size={48} color="#ccc" />
                    <Text style={styles.emptyText}>Nenhum serviço recente</Text>
                  </View>
                ) : (
                  <View style={styles.recentServicesList}>
                    {metrics.servicosRecentes.map((servico) => (
                      <View key={servico.id} style={styles.recentServiceCard}>
                        <View style={styles.recentServiceHeader}>
                          <View>
                            <Text style={styles.recentServiceClient}>{servico.clienteNome}</Text>
                            <Text style={styles.recentServiceDate}>{servico.data}</Text>
                          </View>
                          <View
                            style={[
                              styles.statusBadge,
                              { backgroundColor: getStatusColor(servico.status) + '20' },
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusText,
                                { color: getStatusColor(servico.status) },
                              ]}
                            >
                              {formatStatus(servico.status)}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.recentServiceMessage} numberOfLines={2}>
                          {servico.mensagem}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>
      </Animated.View>

      {/* Modal de Período Customizado */}
      <Modal
        visible={showPeriodoModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPeriodoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Período Customizado</Text>
              <TouchableOpacity onPress={() => setShowPeriodoModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Data Inicial</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="DD/MM/AAAA"
                  value={dataInicioCustom}
                  onChangeText={setDataInicioCustom}
                  keyboardType="numeric"
                />
                <Text style={styles.modalHint}>Formato: DD/MM/AAAA (ex: 01/01/2024)</Text>
              </View>
              
              <View style={styles.modalInputGroup}>
                <Text style={styles.modalLabel}>Data Final</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="DD/MM/AAAA"
                  value={dataFimCustom}
                  onChangeText={setDataFimCustom}
                  keyboardType="numeric"
                />
                <Text style={styles.modalHint}>Formato: DD/MM/AAAA (ex: 31/01/2024)</Text>
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setShowPeriodoModal(false);
                  setDataInicioCustom('');
                  setDataFimCustom('');
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonConfirm}
                onPress={() => {
                  if (dataInicioCustom && dataFimCustom) {
                    // Valida formato básico
                    const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
                    if (dateRegex.test(dataInicioCustom) && dateRegex.test(dataFimCustom)) {
                      // Valida se as datas são válidas
                      const parseDate = (dateStr: string): Date | null => {
                        const [dia, mes, ano] = dateStr.split('/').map(Number);
                        const date = new Date(ano, mes - 1, dia);
                        if (date.getDate() === dia && date.getMonth() === mes - 1 && date.getFullYear() === ano) {
                          return date;
                        }
                        return null;
                      };
                      
                      const dataInicio = parseDate(dataInicioCustom);
                      const dataFim = parseDate(dataFimCustom);
                      
                      if (!dataInicio || !dataFim) {
                        alert('Por favor, insira datas válidas');
                        return;
                      }
                      
                      if (dataFim < dataInicio) {
                        alert('A data final deve ser maior que a data inicial');
                        return;
                      }
                      
                      setTipoPeriodo('customizado');
                      setShowPeriodoModal(false);
                    } else {
                      alert('Por favor, use o formato DD/MM/AAAA');
                    }
                  } else {
                    alert('Por favor, preencha ambas as datas');
                  }
                }}
              >
                <Text style={styles.modalButtonConfirmText}>Aplicar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  availabilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#17a2b8',
    paddingVertical: 16,
    borderRadius: 15,
    marginBottom: 20,
    gap: 10,
    shadowColor: '#17a2b8',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  availabilityButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Grid de métricas
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  metricCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  // Card de avaliação
  ratingCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  ratingCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingCardInfo: {
    marginLeft: 16,
    flex: 1,
  },
  ratingValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#D97904',
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 4,
  },
  ratingSubtext: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  // Seções
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  // Card de desempenho
  performanceCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  performanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  performanceLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  performanceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#D97904',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  // Distribuição de avaliações
  distributionCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    gap: 14,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  distributionLabelWrapper: {
    minWidth: 90,
  },
  distributionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  distributionStars: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 4,
  },
  distributionBar: {
    flex: 1,
    height: 10,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    overflow: 'hidden',
  },
  distributionFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#D97904',
  },
  distributionCount: {
    minWidth: 28,
    textAlign: 'right',
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  // Serviços recentes
  recentServicesList: {
    gap: 12,
  },
  recentServiceCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  recentServiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recentServiceClient: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  recentServiceDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recentServiceMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999',
  },
  // Card de comparação mensal
  comparisonCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  comparisonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginLeft: 12,
  },
  comparisonItem: {
    marginBottom: 8,
  },
  comparisonLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  comparisonLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  comparisonValues: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  comparisonValueItem: {
    flex: 1,
    alignItems: 'center',
  },
  comparisonValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  comparisonPeriod: {
    fontSize: 12,
    color: '#999',
  },
  comparisonArrow: {
    marginHorizontal: 12,
  },
  comparisonBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  comparisonBadgePositive: {
    backgroundColor: '#28a745',
  },
  comparisonBadgeNegative: {
    backgroundColor: '#dc3545',
  },
  comparisonBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  // Seletor de período
  periodSelector: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  periodSelectorLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  periodButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  periodButtonActive: {
    backgroundColor: '#D97904',
    borderColor: '#D97904',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#fff',
  },
  // Gráfico
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  chartContainer: {
    flexDirection: 'row',
    height: 200,
    marginBottom: 10,
  },
  chartYAxis: {
    width: 30,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  chartYLabel: {
    fontSize: 11,
    color: '#999',
    textAlign: 'right',
  },
  chartArea: {
    flex: 1,
    position: 'relative',
    height: 180,
    marginTop: 10,
  },
  chartGrid: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  chartGridLine: {
    width: '100%',
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  chartLineContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  chartAreaFill: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  chartAreaSegment: {
    position: 'absolute',
    backgroundColor: 'rgba(217, 121, 4, 0.1)',
  },
  chartLine: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  chartLineSegment: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#D97904',
    transformOrigin: 'left center',
  },
  chartPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#D97904',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartPointInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D97904',
  },
  chartValueLabel: {
    position: 'absolute',
    backgroundColor: '#D97904',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  chartValueLabelText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  chartXAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 30,
    marginTop: 8,
  },
  chartXLabel: {
    flex: 1,
    alignItems: 'center',
  },
  chartXLabelText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  modalBody: {
    marginBottom: 20,
  },
  modalInputGroup: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  modalHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalButtonCancel: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
  },
  modalButtonCancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  modalButtonConfirm: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#D97904',
  },
  modalButtonConfirmText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});

