// Importações de bibliotecas externas e componentes do React Native
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';
import { useAuth, useSolicitacoes, useProfissionais, useAvaliacoes, useUsuarios, useMensagens } from '../hooks/useFirebase';
import { useFirebaseContext } from '../config/FirebaseProvider';
import { doc, getDoc } from 'firebase/firestore';

// Define os possíveis status que um serviço pode ter
type StatusServico = 'aprovado' | 'rejeitado' | 'pendente';

// Interface que define a estrutura de um serviço prestado pelo usuário
// Contém informações do profissional que prestou o serviço
interface ServicoPrestado {
  id: number;
  nome: string;
  avaliacoes: number;
  rating: number;
  status: StatusServico;
  imagem: any;
}

// Interface que define a estrutura de um serviço solicitado pelo usuário
// Contém informações do profissional contratado
interface ServicoSolicitado {
  id: number;
  profissional: string;
  especialidade: string;
  data: string;
  status: StatusServico;
  imagem: any;
}

// Interface que define a estrutura de uma avaliação do cliente
interface AvaliacaoCliente {
  categoria: string;
  nota: number;
}

// Interface que define a estrutura do perfil do cliente
interface PerfilCliente {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  cidade: string;
  estado: string;
  imagem: any;
  avaliacoes: AvaliacaoCliente[];
}

// Dados mockados (simulados) de serviços prestados
// Representa os profissionais que trabalharam para o usuário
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

// Dados mockados (simulados) de serviços solicitados
// Representa os profissionais que o usuário contratou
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
    status: 'aprovado',
    imagem: require('../assets/calheiro.jpg'),
  },
];

// Dados mockados de perfis de clientes com suas avaliações
const perfisClientesMock: { [key: number]: PerfilCliente } = {
  1: {
    id: 1,
    nome: 'Maria Silva',
    telefone: '(11) 98765-4321',
    email: 'maria.silva@email.com',
    cidade: 'São Paulo',
    estado: 'SP',
    imagem: require('../assets/perfil.jpg'),
    avaliacoes: [
      { categoria: 'Qualidade do serviço', nota: 5 },
      { categoria: 'Preço', nota: 4 },
      { categoria: 'Pontualidade', nota: 5 },
      { categoria: 'Trato Pessoal', nota: 5 },
    ],
  },
  2: {
    id: 2,
    nome: 'João Santos',
    telefone: '(11) 97654-3210',
    email: 'joao.santos@email.com',
    cidade: 'São Paulo',
    estado: 'SP',
    imagem: require('../assets/perfil.jpg'),
    avaliacoes: [
      { categoria: 'Qualidade do serviço', nota: 3 },
      { categoria: 'Preço', nota: 2 },
      { categoria: 'Pontualidade', nota: 3 },
      { categoria: 'Trato Pessoal', nota: 4 },
    ],
  },
  3: {
    id: 3,
    nome: 'Ana Costa',
    telefone: '(11) 96543-2109',
    email: 'ana.costa@email.com',
    cidade: 'São Paulo',
    estado: 'SP',
    imagem: require('../assets/perfil.jpg'),
    avaliacoes: [
      { categoria: 'Qualidade do serviço', nota: 4 },
      { categoria: 'Preço', nota: 4 },
      { categoria: 'Pontualidade', nota: 3 },
      { categoria: 'Trato Pessoal', nota: 4 },
    ],
  },
  4: {
    id: 4,
    nome: 'Carlos Oliveira',
    telefone: '(11) 95432-1098',
    email: 'carlos.oliveira@email.com',
    cidade: 'São Paulo',
    estado: 'SP',
    imagem: require('../assets/perfil.jpg'),
    avaliacoes: [
      { categoria: 'Qualidade do serviço', nota: 5 },
      { categoria: 'Preço', nota: 5 },
      { categoria: 'Pontualidade', nota: 5 },
      { categoria: 'Trato Pessoal', nota: 5 },
    ],
  },
};

// Componente principal da tela de histórico
// Exibe os serviços prestados e solicitados pelo usuário
export default function HistoryScreen() {
  // Hook para navegação entre telas
  const router = useRouter();
  const { user } = useAuth();
  const { db } = useFirebaseContext();
  const { buscarSolicitacoesUsuario, buscarSolicitacoesProfissional } = useSolicitacoes();
  const { profissionais, verificarSeEhProfissional, buscarProfissionais } = useProfissionais();
  const { criarAvaliacao, buscarAvaliacoesProfissional } = useAvaliacoes();
  const { buscarPerfilUsuario } = useUsuarios();
  const { criarOuObterConversa } = useMensagens();
  
  // Estado que controla qual aba está ativa: 'prestados' ou 'solicitados'
  const [abaAtiva, setAbaAtiva] = useState<'prestados' | 'solicitados'>('prestados');
  
  // Estados para serviços reais do Firebase
  const [servicosSolicitados, setServicosSolicitados] = useState<any[]>([]);
  const [servicosPrestados, setServicosPrestados] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(false);

  // Estados para o modal de avaliação
  const [mostrarModalAvaliacao, setMostrarModalAvaliacao] = useState(false);
  const [servicoAvaliando, setServicoAvaliando] = useState<ServicoPrestado | ServicoSolicitado | null>(null);
  const [avaliacoes, setAvaliacoes] = useState({
    qualidade: 0,
    preco: 0,
    pontualidade: 0,
    tratoPessoal: 0,
  });

  // Estados para o modal de perfil do cliente
  const [mostrarModalCliente, setMostrarModalCliente] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState<PerfilCliente | null>(null);
  const [statusServicoModal, setStatusServicoModal] = useState<StatusServico | null>(null);
  
  // Estados para o modal de perfil do profissional
  const [mostrarModalProfissional, setMostrarModalProfissional] = useState(false);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState<any>(null);
  const [avaliacoesProfissional, setAvaliacoesProfissional] = useState<AvaliacaoCliente[]>([]);

  // Referência para animação de fade (opacidade) do header e conteúdo
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Referência para animação de slide (translação vertical) do header e conteúdo
  const slideAnim = useRef(new Animated.Value(30)).current;
  
  // Referência para animações individuais de cada card de serviço
  // Armazena um objeto com o ID do serviço como chave e o valor animado como valor
  const cardAnimations = useRef<{ [key: number]: Animated.Value }>({}).current;

  // Efeito que executa animações quando o componente é montado
  useEffect(() => {
    // Executa animações paralelas de fade e slide para o header e conteúdo
    Animated.parallel([
      // Animação de fade: aumenta a opacidade de 0 para 1 ao longo de 600ms
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      // Animação de slide: move de 30px para 0px (vertical) ao longo de 600ms
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Cria animações individuais para cada card de serviço
    // Cada card aparece com um delay escalonado (120ms entre cada um)
    [...servicosPrestados, ...servicosSolicitados].forEach((servico, index) => {
      const anim = new Animated.Value(0);
      cardAnimations[servico.id] = anim;
      Animated.timing(anim, {
        toValue: 1,
        duration: 400,
        delay: index * 120, // Delay escalonado para efeito cascata
        useNativeDriver: true,
      }).start();
    });
  }, [fadeAnim, slideAnim, cardAnimations, servicosPrestados, servicosSolicitados]);

  // Carrega os serviços do Firebase
  useEffect(() => {
    const carregarServicos = async () => {
      if (!user) {
        setCarregando(false);
        return;
      }
      
      setCarregando(true);
      console.log('Iniciando carregamento de serviços...');
      try {
        // 1. Garante que os profissionais estão carregados primeiro
        console.log('Carregando profissionais...');
        const resultadoProfissionais = await buscarProfissionais();
        const profissionaisLista = resultadoProfissionais.success && resultadoProfissionais.data ? resultadoProfissionais.data : profissionais;
        console.log('Profissionais carregados:', profissionaisLista.length);
        
        // 2. Busca solicitações do usuário (serviços solicitados)
        console.log('Buscando serviços solicitados...');
        const resultadoSolicitados = await buscarSolicitacoesUsuario(user.uid);
        console.log('Serviços solicitados encontrados:', resultadoSolicitados.success ? (resultadoSolicitados.data?.length || 0) : 0);
        
        if (resultadoSolicitados.success && resultadoSolicitados.data) {
          // Converte solicitações para o formato esperado
          const servicosFormatados = resultadoSolicitados.data.map((solicitacao: any) => {
            // Busca dados do profissional
            const profissional = profissionaisLista.find((p: any) => p.id === solicitacao.profissionalId);
            
            // Formata data
            let dataFormatada = '';
            if (solicitacao.criadoEm) {
              const timestamp = solicitacao.criadoEm.toDate ? solicitacao.criadoEm.toDate() : new Date(solicitacao.criadoEm);
              dataFormatada = timestamp.toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
              });
            }
            
            // Mapeia status do Firestore para o formato esperado
            let statusFormatado = solicitacao.status || 'pendente';
            if (statusFormatado === 'aceita' || statusFormatado === 'concluida') {
              statusFormatado = 'aprovado';
            } else if (statusFormatado === 'recusada') {
              statusFormatado = 'rejeitado';
            }
            
            const statusAceito = solicitacao.status === 'aceita' || solicitacao.status === 'concluida';
            const telefoneProfissional = statusAceito ? (profissional?.telefone || '') : '';
            
            return {
              id: solicitacao.id,
              profissional: profissional?.nome || 'Profissional',
              especialidade: profissional?.categoria || profissional?.especialidade || '',
              data: dataFormatada,
              status: statusFormatado,
              statusOriginal: solicitacao.status || 'pendente',
              imagem: profissional?.imagem || null,
              solicitacaoId: solicitacao.id,
              profissionalId: solicitacao.profissionalId,
              telefone: telefoneProfissional,
              email: statusAceito ? (profissional?.email || '') : ''
            };
          });
          
          setServicosSolicitados(servicosFormatados);
        } else {
          setServicosSolicitados([]);
        }
        
        // 3. Verifica se o usuário é profissional e busca suas solicitações recebidas
        console.log('👷 Verificando se é profissional...');
        const resultadoProfissional = await verificarSeEhProfissional(user.uid);
          console.log('É profissional?', resultadoProfissional.isProfessional);
        
        if (resultadoProfissional.success && resultadoProfissional.isProfessional && resultadoProfissional.profissional) {
          const profissionalId = resultadoProfissional.profissional.id;
          console.log('📤 Buscando serviços prestados para profissional:', profissionalId);
          
          // Busca todas as solicitações do profissional (não apenas pendentes)
          const resultadoPrestados = await buscarSolicitacoesProfissional(profissionalId, false);
          console.log('Serviços prestados encontrados:', resultadoPrestados.success ? (resultadoPrestados.data?.length || 0) : 0);
          
          if (resultadoPrestados.success && resultadoPrestados.data && resultadoPrestados.data.length > 0) {
            // Para cada solicitação, busca os dados do usuário/cliente
            const servicosPrestadosFormatados = await Promise.all(
              resultadoPrestados.data.map(async (solicitacao: any) => {
                // Busca dados do usuário/cliente
                let dadosUsuario = null;
                try {
                  const perfilResult = await buscarPerfilUsuario(solicitacao.usuarioId);
                  if (perfilResult.success && perfilResult.data) {
                    dadosUsuario = perfilResult.data;
                  }
                } catch (error) {
                  console.warn('Erro ao buscar perfil do usuário:', error);
                }
                
                // Mapeia status do Firestore para o formato esperado
                let statusFormatado = solicitacao.status || 'pendente';
                if (statusFormatado === 'aceita' || statusFormatado === 'concluida') {
                  statusFormatado = 'aprovado';
                } else if (statusFormatado === 'recusada') {
                  statusFormatado = 'rejeitado';
                }
                
                return {
                  id: solicitacao.id,
                  nome: dadosUsuario?.nome || solicitacao.nomeUsuario || 'Cliente',
                  avaliacoes: 0,
                  rating: 0,
                  status: statusFormatado,
                  statusOriginal: solicitacao.status || 'pendente',
                  imagem: dadosUsuario?.fotoPerfil || null,
                  usuarioId: solicitacao.usuarioId,
                  solicitacaoId: solicitacao.id,
                  // Para avaliar: o profissionalId é o ID do profissional logado (que está recebendo a solicitação)
                  profissionalId: profissionalId,
                  telefone: statusFormatado === 'aprovado' ? (dadosUsuario?.telefone || solicitacao.telefoneUsuario || '') : '',
                  email: statusFormatado === 'aprovado' ? (dadosUsuario?.email || solicitacao.emailUsuario || '') : '',
                  cidade: (dadosUsuario?.cidade && String(dadosUsuario.cidade).trim()) || '',
                  estado: (dadosUsuario?.estado && String(dadosUsuario.estado).trim()) || '',
                  mensagem: solicitacao.mensagem || '',
                  // Guarda os dados do usuário completos para usar no modal
                  dadosUsuarioCompletos: dadosUsuario
                };
              })
            );
            
            setServicosPrestados(servicosPrestadosFormatados);
          } else {
            // Se não há solicitações, limpa a lista
            setServicosPrestados([]);
          }
        } else {
          // Se não é profissional, limpa os serviços prestados
          setServicosPrestados([]);
        }
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
        setServicosSolicitados([]);
        setServicosPrestados([]);
      } finally {
        console.log('Carregamento finalizado');
        setCarregando(false);
      }
    };
    
    carregarServicos();
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Separa os serviços prestados por status (aprovado, pendente, rejeitado)
  // Usa useMemo para evitar recalcular a cada render
  const separarServicosPrestados = useMemo(() => {
    return {
      aprovado: servicosPrestados.filter((servico) => servico.status === 'aprovado'),
      pendente: servicosPrestados.filter((servico) => servico.status === 'pendente'),
      rejeitado: servicosPrestados.filter((servico) => servico.status === 'rejeitado'),
    };
  }, [servicosPrestados]);

  // Separa os serviços solicitados por status
  const separarServicosSolicitados = useMemo(() => {
    return {
      aprovado: servicosSolicitados.filter((servico: any) => 
        servico.status === 'aprovado' || 
        (servico as any).statusOriginal === 'aceita' || 
        (servico as any).statusOriginal === 'concluida'
      ),
      pendente: servicosSolicitados.filter((servico: any) => 
        servico.status === 'pendente' || 
        (servico as any).statusOriginal === 'pendente'
      ),
      rejeitado: servicosSolicitados.filter((servico: any) => 
        servico.status === 'rejeitado' || 
        (servico as any).statusOriginal === 'recusada'
      ),
    };
  }, [servicosSolicitados]);

  // Função que renderiza as estrelas de avaliação
  // Recebe um rating (1-5) e retorna 5 ícones de estrela (preenchida ou vazia)
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, index) => (
      <Ionicons
        key={index}
        name={index < rating ? 'star' : 'star-outline'} // Estrela preenchida se index < rating
        size={16}
        color="#FFD700"
      />
    ));
  };

  // Função que retorna o título da seção baseado no status
  // Converte o status para o plural para exibir como título de seção
  const getTituloStatus = (status: StatusServico) => {
    if (status === 'aprovado') return 'Aprovados';
    if (status === 'rejeitado') return 'Rejeitados';
    return 'Pendentes';
  };

  // Função que abre o modal de avaliação
  const abrirModalAvaliacao = (servico: ServicoPrestado | ServicoSolicitado) => {
    setServicoAvaliando(servico);
    setAvaliacoes({
      qualidade: 0,
      preco: 0,
      pontualidade: 0,
      tratoPessoal: 0,
    });
    setMostrarModalAvaliacao(true);
  };

  // Função que fecha o modal de avaliação
  const fecharModalAvaliacao = () => {
    setMostrarModalAvaliacao(false);
    setServicoAvaliando(null);
    setAvaliacoes({
      qualidade: 0,
      preco: 0,
      pontualidade: 0,
      tratoPessoal: 0,
    });
  };

  // Função que define a avaliação de uma categoria
  const definirAvaliacao = (categoria: keyof typeof avaliacoes, valor: number) => {
    setAvaliacoes(prev => ({
      ...prev,
      [categoria]: valor,
    }));
  };

  // Função que renderiza as estrelas clicáveis para avaliação
  const renderEstrelasAvaliacao = (categoria: keyof typeof avaliacoes, valorAtual: number) => {
    return Array.from({ length: 5 }).map((_, index) => {
      const valor = index + 1;
      return (
        <TouchableOpacity
          key={index}
          onPress={() => definirAvaliacao(categoria, valor)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={valor <= valorAtual ? 'star' : 'star-outline'}
            size={28}
            color={valor <= valorAtual ? '#FFD700' : '#ddd'}
          />
        </TouchableOpacity>
      );
    });
  };

  // Função que salva a avaliação no Firebase
  const salvarAvaliacao = async () => {
    if (avaliacoes.qualidade === 0 || avaliacoes.preco === 0 || 
        avaliacoes.pontualidade === 0 || avaliacoes.tratoPessoal === 0) {
      Alert.alert('Atenção', 'Por favor, avalie todas as categorias.');
      return;
    }

    if (!servicoAvaliando || !user) {
      Alert.alert('Erro', 'Dados insuficientes para salvar a avaliação.');
      return;
    }

    try {
      // Calcula média das avaliações
      const notaMedia = (avaliacoes.qualidade + avaliacoes.preco + avaliacoes.pontualidade + avaliacoes.tratoPessoal) / 4;
      
      // Pega o ID do profissional (pode vir de diferentes campos dependendo se é serviço prestado ou solicitado)
      // Para serviços solicitados: profissionalId está no objeto
      // Para serviços prestados: precisamos verificar o userId do serviço e buscar o profissionalId
      let profissionalId = (servicoAvaliando as any).profissionalId;
      
      // Se não encontrou e é serviço prestado, tenta buscar o profissionalId pelo userId
      if (!profissionalId && (servicoAvaliando as any).usuarioId) {
        try {
          const resultadoProfissional = await verificarSeEhProfissional((servicoAvaliando as any).usuarioId);
          if (resultadoProfissional.success && resultadoProfissional.isProfessional && resultadoProfissional.profissional) {
            profissionalId = resultadoProfissional.profissional.id;
          }
        } catch (error) {
          console.warn('Erro ao buscar profissionalId:', error);
        }
      }
      
      // Fallback: tenta usar o ID do serviço (não recomendado, mas pode funcionar em alguns casos)
      if (!profissionalId) {
        profissionalId = (servicoAvaliando as any).id?.toString();
      }
      
      if (!profissionalId) {
        Alert.alert('Erro', 'Não foi possível identificar o profissional. Certifique-se de que o serviço foi associado a um profissional.');
        return;
      }
      
      console.log('📝 Salvando avaliação para profissional:', profissionalId);

      // Salva a avaliação no Firebase
      const resultado = await criarAvaliacao(
        profissionalId,
        user.uid,
        notaMedia,
        undefined,
        avaliacoes
      );
      
      if (resultado.success) {
        Alert.alert('Sucesso', 'Avaliação salva com sucesso!');
        fecharModalAvaliacao();
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao salvar avaliação');
      }
    } catch (error: any) {
      Alert.alert('Erro', 'Erro ao salvar avaliação: ' + error.message);
    }
  };

  // Função que abre o modal de perfil do cliente
  const abrirModalCliente = async (servico: ServicoPrestado) => {
    // Busca dados atualizados do cliente (tentativa)
    const usuarioId = (servico as any).usuarioId;
    let dadosUsuarioCompletos = null;
    
    if (usuarioId) {
      try {
        const perfilResult = await buscarPerfilUsuario(usuarioId);
        if (perfilResult.success && perfilResult.data) {
          dadosUsuarioCompletos = perfilResult.data;
        } else {
          console.log('Perfil não encontrado ou erro:', perfilResult.error);
        }
      } catch (error) {
        console.warn('Erro ao buscar perfil do usuário no modal:', error);
      }
    }
    
    // Usa dados do serviço (que já foram carregados com cidade/estado)
    const servicoData = servico as any;
    
    // Tenta usar dados do usuário completo que já vêm no serviço
    const dadosUsuarioServico = servicoData.dadosUsuarioCompletos || null;
    
    // Cria objeto de cliente a partir dos dados do serviço e do perfil buscado
    const cliente: PerfilCliente = {
      id: servicoData.solicitacaoId || servico.id,
      nome: dadosUsuarioCompletos?.nome || dadosUsuarioServico?.nome || servico.nome,
      telefone: (servico.status === 'aprovado' && (dadosUsuarioCompletos?.telefone || dadosUsuarioServico?.telefone)) 
        ? (dadosUsuarioCompletos?.telefone || dadosUsuarioServico?.telefone) 
        : (servicoData.telefone || ''),
      email: servicoData.email || '',
      // Prioriza: dados buscados agora > dados do serviço > dados do objeto serviço direto
      cidade: (dadosUsuarioCompletos?.cidade && String(dadosUsuarioCompletos.cidade).trim()) 
        || (dadosUsuarioServico?.cidade && String(dadosUsuarioServico.cidade).trim())
        || (servicoData.cidade && String(servicoData.cidade).trim()) 
        || '',
      estado: (dadosUsuarioCompletos?.estado && String(dadosUsuarioCompletos.estado).trim()) 
        || (dadosUsuarioServico?.estado && String(dadosUsuarioServico.estado).trim())
        || (servicoData.estado && String(servicoData.estado).trim()) 
        || '',
      imagem: dadosUsuarioCompletos?.fotoPerfil || dadosUsuarioServico?.fotoPerfil || servico.imagem || require('../assets/perfil.jpg'),
      avaliacoes: []
    };
    
    // Debug: verificar dados
    console.log('Dados do cliente no modal:', {
      'servico completo': servicoData,
      nome: cliente.nome,
      telefone: cliente.telefone,
      cidade: cliente.cidade,
      estado: cliente.estado,
      'cidade do serviço': servicoData.cidade,
      'estado do serviço': servicoData.estado,
      'usuarioId': usuarioId,
      dadosUsuarioCompletos: dadosUsuarioCompletos ? {
        cidade: dadosUsuarioCompletos.cidade,
        estado: dadosUsuarioCompletos.estado
      } : null
    });
    
    // Busca se o cliente é um profissional para buscar suas avaliações
    if (usuarioId) {
      try {
        // Verifica se é profissional
        const resultadoProfissional = await verificarSeEhProfissional(usuarioId);
        
        if (resultadoProfissional.success && resultadoProfissional.isProfessional && resultadoProfissional.profissional) {
          const profissionalId = resultadoProfissional.profissional.id;
          
          // Busca as avaliações do profissional
          const resultadoAvaliacoes = await buscarAvaliacoesProfissional(profissionalId);
          
          if (resultadoAvaliacoes.success && resultadoAvaliacoes.data) {
            // Calcula as médias das avaliações por categoria
            const categorias: { [key: string]: { soma: number; quantidade: number } } = {
              'Qualidade do serviço': { soma: 0, quantidade: 0 },
              'Preço': { soma: 0, quantidade: 0 },
              'Pontualidade': { soma: 0, quantidade: 0 },
              'Trato Pessoal': { soma: 0, quantidade: 0 }
            };
            
            // Processa todas as avaliações
            resultadoAvaliacoes.data.forEach((avaliacao: any) => {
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
            
            // Converte para o formato esperado
            const avaliacoesFormatadas: AvaliacaoCliente[] = [];
            Object.keys(categorias).forEach(categoria => {
              const dados = categorias[categoria];
              if (dados.quantidade > 0) {
                avaliacoesFormatadas.push({
                  categoria,
                  nota: Math.round((dados.soma / dados.quantidade) * 10) / 10 // Arredonda para 1 casa decimal
                });
              }
            });
            
            cliente.avaliacoes = avaliacoesFormatadas;
          }
        }
      } catch (error) {
        console.warn('Erro ao buscar avaliações do cliente:', error);
      }
    }
    
    setClienteSelecionado(cliente);
    setStatusServicoModal(servico.status);
    setMostrarModalCliente(true);
  };

  // Função que fecha o modal de perfil do cliente
  const fecharModalCliente = () => {
    setMostrarModalCliente(false);
    setClienteSelecionado(null);
    setStatusServicoModal(null);
  };

  // Função que abre o modal de perfil do profissional
  const abrirModalProfissional = async (servico: ServicoSolicitado) => {
    const profissionalId = (servico as any).profissionalId;
    if (!profissionalId) {
      Alert.alert('Erro', 'ID do profissional não encontrado');
      return;
    }

    try {
      // Busca dados do profissional
      const profissionalEncontrado = profissionais.find((p: any) => p.id === profissionalId);
      
      if (!profissionalEncontrado) {
        Alert.alert('Erro', 'Profissional não encontrado');
        return;
      }

      // Busca as avaliações do profissional
      const resultadoAvaliacoes = await buscarAvaliacoesProfissional(profissionalId);
      
      let avaliacoesFormatadas: AvaliacaoCliente[] = [];
      if (resultadoAvaliacoes.success && resultadoAvaliacoes.data && resultadoAvaliacoes.data.length > 0) {
        // Calcula as médias das avaliações por categoria
        const categorias: { [key: string]: { soma: number; quantidade: number } } = {
          'Qualidade do serviço': { soma: 0, quantidade: 0 },
          'Preço': { soma: 0, quantidade: 0 },
          'Pontualidade': { soma: 0, quantidade: 0 },
          'Trato Pessoal': { soma: 0, quantidade: 0 }
        };
        
        // Processa todas as avaliações
        resultadoAvaliacoes.data.forEach((avaliacao: any) => {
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
        
        // Converte para o formato esperado
        Object.keys(categorias).forEach(categoria => {
          const dados = categorias[categoria];
          if (dados.quantidade > 0) {
            avaliacoesFormatadas.push({
              categoria,
              nota: Math.round((dados.soma / dados.quantidade) * 10) / 10
            });
          }
        });
      }

      setProfissionalSelecionado({
        ...profissionalEncontrado,
        imagem: profissionalEncontrado.imagem || servico.imagem,
        telefone: servico.telefone || profissionalEncontrado.telefone || '',
        email: (servico as any).email || profissionalEncontrado.email || ''
      });
      setAvaliacoesProfissional(avaliacoesFormatadas);
      setMostrarModalProfissional(true);
    } catch (error) {
      console.warn('Erro ao buscar dados do profissional:', error);
      Alert.alert('Erro', 'Erro ao carregar dados do profissional');
    }
  };

  // Função que fecha o modal de perfil do profissional
  const fecharModalProfissional = () => {
    setMostrarModalProfissional(false);
    setProfissionalSelecionado(null);
    setAvaliacoesProfissional([]);
  };

  // Função que retorna os estilos do badge baseado no status
  // Retorna um array de estilos combinando o estilo base com o estilo específico do status
  const getBadgeStyle = (status: StatusServico) => {
    if (status === 'aprovado') return [styles.statusBadge, styles.badgeAprovado];
    if (status === 'rejeitado') return [styles.statusBadge, styles.badgeRejeitado];
    return [styles.statusBadge, styles.badgePendente];
  };

  // Função que retorna o estilo do card baseado no status
  // Define a cor de fundo do card de acordo com o status do serviço
  const getCardStyle = (status: StatusServico) => {
    if (status === 'aprovado') return styles.cardAprovado;
    if (status === 'rejeitado') return styles.cardRejeitado;
    return styles.cardPendente;
  };

  // Função que retorna a cor do texto baseado no status
  // Todos os textos usam cor escura (preto)
  const getTextColor = (status: StatusServico) => {
    return styles.textDark;
  };

  // Função que retorna o ícone do status
  const getStatusIcon = (status: StatusServico) => {
    if (status === 'aprovado') {
      return <Ionicons name="checkmark-circle" size={20} color="#28a745" />;
    }
    if (status === 'rejeitado') {
      return <Ionicons name="close-circle" size={20} color="#dc3545" />;
    }
    return null;
  };

  // Função que retorna o estilo do ponto indicador baseado no status
  // Define a cor do ponto ao lado do número de avaliações
  const getDotStyle = (status: StatusServico) => {
    if (status === 'aprovado') return styles.dotAprovado;
    if (status === 'rejeitado') return styles.dotRejeitado;
    return styles.dotPendente;
  };

  // Função que renderiza um card de serviço prestado
  // Exibe informações do profissional que prestou o serviço ao usuário
  const renderServicoPrestado = (servico: ServicoPrestado) => {
    // Obtém a animação específica deste card ou cria uma padrão se não existir
    const anim = cardAnimations[servico.id] ?? new Animated.Value(1);

    return (
      <Animated.View
        style={[
          styles.card,
          getCardStyle(servico.status), // Aplica cor de fundo baseada no status
          {
            opacity: anim, // Controla opacidade da animação
            transform: [
              {
                // Animação de slide vertical: começa em 40px e vai para 0
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          },
        ]}
      >
        {/* Imagem do perfil do cliente */}
        {servico.imagem ? (
          typeof servico.imagem === 'string' ? (
            <Image source={{ uri: servico.imagem }} style={styles.profileImage} />
          ) : (
            <Image source={servico.imagem} style={styles.profileImage} />
          )
        ) : (
          <View style={[styles.profileImage, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
            <Ionicons name="person" size={30} color="#ccc" />
          </View>
        )}
        
        <View style={styles.cardContent}>
          {/* Seção com informações do profissional */}
          <View style={styles.infoSection}>
            {/* Nome do profissional */}
            <Text style={[styles.nome, getTextColor(servico.status)]}>{servico.nome}</Text>
            
            {/* Container com estrelas de avaliação */}
            <View style={styles.starsContainer}>
              {renderStars(servico.rating)}
            </View>
          </View>
          
          {/* Container com botões: botão de avaliar e botão de detalhes */}
          <View style={styles.buttonsContainer}>
            {/* Botão para avaliar o serviço - não aparece para serviços rejeitados ou pendentes */}
            {servico.status !== 'rejeitado' && servico.status !== 'pendente' && (
              <TouchableOpacity 
                style={styles.avaliarButton}
                onPress={() => abrirModalAvaliacao(servico)}
              >
                <Ionicons name="star" size={16} color="#fff" />
                <Text style={styles.avaliarButtonText}>Avaliar</Text>
              </TouchableOpacity>
            )}
            
            {/* Botão para ver detalhes do serviço - abre modal com perfil do cliente */}
            <TouchableOpacity 
              style={styles.secondaryButton}
              onPress={() => abrirModalCliente(servico)}
            >
              <Ionicons name="information-circle-outline" size={18} color="#D97904" />
              <Text style={styles.secondaryButtonText}>Detalhes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  };

  // Função que renderiza um card de serviço solicitado
  // Exibe informações do profissional que o usuário contratou
  const renderServicoSolicitado = (servico: ServicoSolicitado) => {
    // Obtém a animação específica deste card ou cria uma padrão se não existir
    const anim = cardAnimations[servico.id] ?? new Animated.Value(1);

    return (
      <Animated.View
        style={[
          styles.cardSolicitado,
          {
            opacity: anim, // Controla opacidade da animação
            transform: [
              {
                // Animação de slide vertical: começa em 40px e vai para 0
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          },
        ]}
      >
        {/* Imagem do perfil do profissional */}
        {servico.imagem ? (
          typeof servico.imagem === 'string' ? (
            <Image source={{ uri: servico.imagem }} style={styles.solicitadoImage} />
          ) : (
            <Image source={servico.imagem} style={styles.solicitadoImage} />
          )
        ) : (
          <View style={[styles.solicitadoImage, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
            <Ionicons name="person" size={30} color="#ccc" />
          </View>
        )}

        {/* Seção com informações do serviço solicitado */}
        <View style={styles.solicitadoInfo}>
          {/* Nome do profissional */}
          <Text style={styles.solicitadoProfissional}>{servico.profissional}</Text>
          {/* Especialidade do profissional */}
          <Text style={styles.solicitadoEspecialidade}>{servico.especialidade}</Text>
          {/* Data do serviço */}
          <Text style={styles.solicitadoData}>{servico.data}</Text>
          
          {/* Mostra telefone apenas se a solicitação foi aceita ou concluída */}
          {((servico as any).statusOriginal === 'aceita' || (servico as any).statusOriginal === 'concluida' || servico.status === 'aprovado') && servico.telefone && (
            <View style={styles.contatoInfo}>
              <Ionicons name="call" size={14} color="#D97904" />
              <Text style={styles.contatoText}>{servico.telefone}</Text>
            </View>
          )}
          
          {/* Mostra mensagem se ainda está pendente */}
          {((servico as any).statusOriginal === 'pendente' || servico.status === 'pendente') && (
            <View style={styles.statusInfo}>
              <Ionicons name="time-outline" size={14} color="#666" />
              <Text style={styles.statusText}>Aguardando aprovação do profissional</Text>
            </View>
          )}
          
          {/* Mostra mensagem se foi recusada */}
          {((servico as any).statusOriginal === 'recusada' || servico.status === 'rejeitado') && (
            <View style={styles.statusInfo}>
              <Ionicons name="close-circle" size={14} color="#ff4444" />
              <Text style={[styles.statusText, { color: '#ff4444' }]}>Solicitação recusada</Text>
            </View>
          )}
        </View>

        {/* Container com botões: botão de avaliar, chat e botão de detalhes */}
        <View style={styles.solicitadoButtonsContainer}>
          {/* Botão para avaliar o serviço - só aparece se foi aceito */}
          {servico.status !== 'rejeitado' && servico.status !== 'recusada' && (servico.status === 'aceita' || servico.status === 'concluida' || servico.status === 'aprovado') && (
            <TouchableOpacity 
              style={styles.avaliarButton}
              onPress={() => abrirModalAvaliacao(servico)}
            >
              <Ionicons name="star" size={16} color="#fff" />
              <Text style={styles.avaliarButtonText}>Avaliar</Text>
            </TouchableOpacity>
          )}
          
          {/* Botão de chat - só aparece se foi aceito */}
          {servico.status !== 'rejeitado' && servico.status !== 'recusada' && (servico.status === 'aceita' || servico.status === 'concluida' || servico.status === 'aprovado') && (servico as any).profissionalId && (
            <TouchableOpacity 
              style={styles.chatButton}
              onPress={async () => {
                const profissionalDocId = (servico as any).profissionalId;
                if (user?.uid && profissionalDocId && db) {
                  try {
                    // Busca o documento do profissional para obter o userId
                    const profissionalRef = doc(db, 'profissionais', profissionalDocId);
                    const profissionalDoc = await getDoc(profissionalRef);
                    
                    if (!profissionalDoc.exists()) {
                      Alert.alert('Erro', 'Profissional não encontrado');
                      return;
                    }
                    
                    const profissionalData = profissionalDoc.data();
                    const profissionalUserId = profissionalData.userId;
                    
                    if (!profissionalUserId) {
                      Alert.alert('Erro', 'Não foi possível identificar o profissional');
                      return;
                    }
                    
                    const resultado = await criarOuObterConversa(user.uid, profissionalUserId, (servico as any).solicitacaoId);
                    if (resultado.success && resultado.conversaId) {
                      router.push({
                        pathname: '/ChatScreen',
                        params: {
                          conversaId: resultado.conversaId,
                          outroUsuarioId: profissionalUserId,
                          outroUsuarioNome: servico.profissional,
                          outroUsuarioTipo: 'profissional',
                        },
                      });
                    } else {
                      Alert.alert('Erro', resultado.error || 'Não foi possível abrir o chat');
                    }
                  } catch (error: any) {
                    console.error('Erro ao abrir chat:', error);
                    Alert.alert('Erro', 'Não foi possível abrir o chat: ' + (error.message || 'Erro desconhecido'));
                  }
                }
              }}
            >
              <Ionicons name="chatbubbles" size={16} color="#fff" />
              <Text style={styles.chatButtonText}>Chat</Text>
            </TouchableOpacity>
          )}
          
          {/* Botão para ver detalhes do profissional */}
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => abrirModalProfissional(servico)}
          >
            <Ionicons name="information-circle-outline" size={18} color="#D97904" />
            <Text style={styles.secondaryButtonText}>Detalhes</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  // Retorna o JSX principal do componente
  return (
    <View style={styles.container}>
      {/* Header com gradiente e botão de voltar */}
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <Animated.View
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim, // Aplica animação de fade
              transform: [{ translateY: slideAnim }], // Aplica animação de slide
            },
          ]}
        >
          {/* Botão para voltar à tela inicial */}
          <TouchableOpacity onPress={() => router.push('/HomeScreen')}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          {/* Título do header */}
          <Text style={styles.headerTitle}>Histórico</Text>
        </Animated.View>
      </LinearGradient>

      {/* Conteúdo principal com animações */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim, // Aplica animação de fade
            transform: [{ translateY: slideAnim }], // Aplica animação de slide
          },
        ]}
      >
        {/* Seletor de abas: Prestados ou Solicitados */}
        <View style={styles.tabSelector}>
          {/* Botão da aba "Serviços Prestados" */}
          <TouchableOpacity
            style={[styles.tabButton, abaAtiva === 'prestados' && styles.tabButtonActive]}
            onPress={() => setAbaAtiva('prestados')} // Ativa a aba de prestados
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
          
          {/* Botão da aba "Serviços Solicitados" */}
          <TouchableOpacity
            style={[styles.tabButton, abaAtiva === 'solicitados' && styles.tabButtonActive]}
            onPress={() => setAbaAtiva('solicitados')} // Ativa a aba de solicitados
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

        {/* Renderiza conteúdo baseado na aba ativa */}
        {abaAtiva === 'prestados' ? (
          // Se a aba ativa for "prestados", renderiza serviços prestados
          <ScrollView
            style={styles.scrollWrapper}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {carregando ? (
              <View style={styles.emptyContainer}>
                <ActivityIndicator size="large" color="#D97904" />
                <Text style={styles.emptyTitle}>Carregando serviços...</Text>
              </View>
            ) : servicosPrestados.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="briefcase-outline" size={42} color="#ccc" />
                <Text style={styles.emptyTitle}>Nenhum serviço prestado ainda</Text>
                <Text style={styles.emptySubtitle}>
                  Quando você receber solicitações de clientes, elas aparecerão aqui.
                </Text>
              </View>
            ) : (
              // Itera sobre os status (aprovado, pendente, rejeitado)
              (['aprovado', 'pendente', 'rejeitado'] as StatusServico[]).map((status) => {
                const lista = separarServicosPrestados[status];
                // Se não houver serviços com este status, não renderiza nada
                if (!lista.length) {
                  return null;
                }

                return (
                  <View key={status} style={styles.statusSection}>
                    {/* Título da seção baseado no status com ícone */}
                    <View style={styles.statusTitleContainer}>
                      {getStatusIcon(status)}
                      <Text style={styles.statusTitle}>{getTituloStatus(status)}</Text>
                    </View>
                    {/* Renderiza cada card de serviço prestado */}
                    {lista.map((servico) => (
                      <View key={servico.id} style={styles.cardWrapper}>
                        {renderServicoPrestado(servico)}
                      </View>
                    ))}
                  </View>
                );
              })
            )}
          </ScrollView>
        ) : (
          // Se a aba ativa for "solicitados", renderiza serviços solicitados
          <ScrollView
            style={styles.scrollWrapper}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Verifica se está carregando ou há serviços solicitados */}
            {carregando ? (
              <View style={styles.emptyContainer}>
                <ActivityIndicator size="large" color="#D97904" />
                <Text style={styles.emptyTitle}>Carregando serviços...</Text>
              </View>
            ) : servicosSolicitados.length === 0 ? (
              // Se não houver serviços, exibe mensagem vazia
              <View style={styles.emptyContainer}>
                <Ionicons name="leaf-outline" size={42} color="#ccc" />
                <Text style={styles.emptyTitle}>Nenhum serviço solicitado ainda</Text>
                <Text style={styles.emptySubtitle}>
                  Quando você contratar um profissional, ele aparecerá aqui.
                </Text>
              </View>
            ) : (
              // Se houver serviços, renderiza organizados por status
              <>
                {(['aprovado', 'pendente', 'rejeitado'] as StatusServico[]).map((status) => {
                  const lista = separarServicosSolicitados[status];
                  if (!lista.length) return null;

                  return (
                    <View key={status} style={styles.statusSection}>
                      <View style={styles.statusTitleContainer}>
                        {getStatusIcon(status)}
                        <Text style={styles.statusTitle}>{getTituloStatus(status)}</Text>
                      </View>
                      {lista.map((servico: any) => (
                        <View key={servico.id} style={styles.cardWrapper}>
                          {renderServicoSolicitado(servico)}
                        </View>
                      ))}
                    </View>
                  );
                })}
              </>
            )}
          </ScrollView>
        )}
      </Animated.View>

      {/* Modal de Avaliação */}
      <Modal
        visible={mostrarModalAvaliacao}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModalAvaliacao}
      >
        <TouchableWithoutFeedback onPress={fecharModalAvaliacao}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderLeft}>
                    <Ionicons name="star" size={32} color="#D97904" />
                    <Text style={styles.modalTitle}>Avaliar Serviço</Text>
                  </View>
                  <TouchableOpacity 
                    onPress={fecharModalAvaliacao}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={24} color="#666" />
                  </TouchableOpacity>
                </View>

                {servicoAvaliando && (
                  <Text style={styles.modalSubtitle}>
                    {('nome' in servicoAvaliando ? servicoAvaliando.nome : servicoAvaliando.profissional)}
                  </Text>
                )}

                <ScrollView style={styles.avaliacoesList} showsVerticalScrollIndicator={false}>
                  {/* Qualidade do serviço */}
                  <View style={styles.categoriaAvaliacao}>
                    <Text style={styles.categoriaLabel}>Qualidade do serviço</Text>
                    <View style={styles.estrelasContainer}>
                      {renderEstrelasAvaliacao('qualidade', avaliacoes.qualidade)}
                    </View>
                  </View>

                  {/* Preço */}
                  <View style={styles.categoriaAvaliacao}>
                    <Text style={styles.categoriaLabel}>Preço</Text>
                    <View style={styles.estrelasContainer}>
                      {renderEstrelasAvaliacao('preco', avaliacoes.preco)}
                    </View>
                  </View>

                  {/* Pontualidade */}
                  <View style={styles.categoriaAvaliacao}>
                    <Text style={styles.categoriaLabel}>Pontualidade</Text>
                    <View style={styles.estrelasContainer}>
                      {renderEstrelasAvaliacao('pontualidade', avaliacoes.pontualidade)}
                    </View>
                  </View>

                  {/* Trato Pessoal */}
                  <View style={styles.categoriaAvaliacao}>
                    <Text style={styles.categoriaLabel}>Trato Pessoal</Text>
                    <View style={styles.estrelasContainer}>
                      {renderEstrelasAvaliacao('tratoPessoal', avaliacoes.tratoPessoal)}
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalButtonCancel]}
                    onPress={fecharModalAvaliacao}
                  >
                    <Text style={styles.modalButtonCancelText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalButtonConfirm]}
                    onPress={salvarAvaliacao}
                  >
                    <Text style={styles.modalButtonConfirmText}>Salvar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Modal de Perfil do Cliente */}
      <Modal
        visible={mostrarModalCliente}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModalCliente}
      >
        <View style={styles.modalOverlay} pointerEvents="box-none">
          <TouchableWithoutFeedback onPress={fecharModalCliente}>
            <View style={styles.modalOverlayTouchable} />
          </TouchableWithoutFeedback>
          <View style={styles.modalContentCliente} pointerEvents="box-none">
            <View style={styles.modalContentClienteInner}>
              <ScrollView 
                contentContainerStyle={styles.modalContentClienteScroll}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                bounces={false}
                onStartShouldSetResponder={() => true}
                onMoveShouldSetResponder={() => true}
                onStartShouldSetResponderCapture={() => true}
                onMoveShouldSetResponderCapture={() => true}
              >
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderLeft}>
                    <Ionicons name="person" size={32} color="#D97904" />
                    <Text style={styles.modalTitle}>Perfil do Cliente</Text>
                  </View>
                  <TouchableOpacity 
                    onPress={fecharModalCliente}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={24} color="#666" />
                  </TouchableOpacity>
                </View>

                {clienteSelecionado && (
                  <>
                    {/* Informações do Cliente */}
                    <View style={styles.clienteInfoCard}>
                      {clienteSelecionado.imagem ? (
                        typeof clienteSelecionado.imagem === 'string' ? (
                          <Image 
                            source={{ uri: clienteSelecionado.imagem }} 
                            style={styles.clienteImage} 
                          />
                        ) : (
                          <Image 
                            source={clienteSelecionado.imagem} 
                            style={styles.clienteImage} 
                          />
                        )
                      ) : (
                        <View style={[styles.clienteImage, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
                          <Ionicons name="person" size={40} color="#ccc" />
                        </View>
                      )}
                      <Text style={styles.clienteNome}>{clienteSelecionado.nome}</Text>
                      {/* Informações confidenciais só para serviços aprovados */}
                      {statusServicoModal === 'aprovado' && (
                        <View style={styles.clienteDetails}>
                          {clienteSelecionado.telefone && clienteSelecionado.telefone.trim() && (
                            <View style={styles.clienteDetailItem}>
                              <Ionicons name="call" size={16} color="#666" />
                              <Text style={styles.clienteDetailText}>{clienteSelecionado.telefone}</Text>
                            </View>
                          )}
                          {((clienteSelecionado.cidade && clienteSelecionado.cidade.trim()) || (clienteSelecionado.estado && clienteSelecionado.estado.trim())) && (
                            <View style={styles.clienteDetailItem}>
                              <Ionicons name="location" size={16} color="#666" />
                              <Text style={styles.clienteDetailText}>
                                {(() => {
                                  const cidade = clienteSelecionado.cidade?.trim() || '';
                                  const estado = clienteSelecionado.estado?.trim() || '';
                                  if (cidade && estado) {
                                    return `${cidade}, ${estado}`;
                                  } else if (cidade) {
                                    return cidade;
                                  } else if (estado) {
                                    return estado;
                                  }
                                  return '';
                                })()}
                              </Text>
                            </View>
                          )}
                        </View>
                      )}
                    </View>

                    {/* Avaliações do Cliente - sempre exibir se houver */}
                    {clienteSelecionado.avaliacoes && clienteSelecionado.avaliacoes.length > 0 && (
                      <View style={styles.avaliacoesSection}>
                        <Text style={styles.avaliacoesSectionTitle}>Avaliações</Text>
                        {clienteSelecionado.avaliacoes.map((avaliacao, index) => (
                          <View key={index} style={styles.avaliacaoItem}>
                            <Text style={styles.avaliacaoCategoria}>{avaliacao.categoria}</Text>
                            <View style={styles.estrelasContainerAvaliacao}>
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Ionicons
                                  key={i}
                                  name={i < Math.round(avaliacao.nota) ? 'star' : 'star-outline'}
                                  size={20}
                                  color={i < Math.round(avaliacao.nota) ? '#FFD700' : '#ddd'}
                                />
                              ))}
                            </View>
                          </View>
                        ))}
                      </View>
                    )}

                    <TouchableOpacity
                      style={[styles.modalButton, styles.modalButtonDenunciar]}
                      onPress={() => {
                        if (!clienteSelecionado) return;
                        fecharModalCliente();
                        router.push({
                          pathname: '/ReportClientScreen',
                          params: {
                            clienteId: (clienteSelecionado as any).userId || (clienteSelecionado as any).id || '',
                            clienteNome: clienteSelecionado.nome || 'Cliente',
                          },
                        });
                      }}
                    >
                      <Ionicons name="flag-outline" size={18} color="#dc3545" />
                      <Text style={styles.modalButtonDenunciarText}>Denunciar Cliente</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.modalButton, styles.modalButtonConfirm]}
                      onPress={fecharModalCliente}
                    >
                      <Text style={styles.modalButtonConfirmText}>Fechar</Text>
                    </TouchableOpacity>
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Perfil do Profissional */}
      <Modal
        visible={mostrarModalProfissional}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModalProfissional}
      >
        <View style={styles.modalOverlay} pointerEvents="box-none">
          <TouchableWithoutFeedback onPress={fecharModalProfissional}>
            <View style={styles.modalOverlayTouchable} />
          </TouchableWithoutFeedback>
          <View style={styles.modalContentCliente} pointerEvents="box-none">
            <View style={styles.modalContentClienteInner}>
              <ScrollView 
                  contentContainerStyle={styles.modalContentClienteScroll}
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled={true}
                  bounces={false}
                  onStartShouldSetResponder={() => true}
                  onMoveShouldSetResponder={() => true}
                  onStartShouldSetResponderCapture={() => true}
                  onMoveShouldSetResponderCapture={() => true}
                >
                  <View style={styles.modalHeader}>
                    <View style={styles.modalHeaderLeft}>
                      <Ionicons name="person" size={32} color="#D97904" />
                      <Text style={styles.modalTitle}>Perfil do Profissional</Text>
                    </View>
                    <TouchableOpacity 
                      onPress={fecharModalProfissional}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close" size={24} color="#666" />
                    </TouchableOpacity>
                  </View>

                  {profissionalSelecionado && (
                    <>
                      {/* Informações do Profissional */}
                      <View style={styles.clienteInfoCard}>
                        {profissionalSelecionado.imagem ? (
                          typeof profissionalSelecionado.imagem === 'string' ? (
                            <Image 
                              source={{ uri: profissionalSelecionado.imagem }} 
                              style={styles.clienteImage} 
                            />
                          ) : (
                            <Image 
                              source={profissionalSelecionado.imagem} 
                              style={styles.clienteImage} 
                            />
                          )
                        ) : (
                          <View style={[styles.clienteImage, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
                            <Ionicons name="person" size={40} color="#ccc" />
                          </View>
                        )}
                        <Text style={styles.clienteNome}>{profissionalSelecionado.nome}</Text>
                        {profissionalSelecionado.categoria && (
                          <Text style={styles.clienteEspecialidade}>{profissionalSelecionado.categoria}</Text>
                        )}
                        
                        {/* Informações de contato (só se a solicitação foi aceita) */}
                        {profissionalSelecionado.telefone && (
                          <View style={styles.clienteDetails}>
                            <View style={styles.clienteDetailItem}>
                              <Ionicons name="call" size={16} color="#666" />
                              <Text style={styles.clienteDetailText}>{profissionalSelecionado.telefone}</Text>
                            </View>
                          </View>
                        )}
                        
                        {profissionalSelecionado.email && (
                          <View style={styles.clienteDetails}>
                            <View style={styles.clienteDetailItem}>
                              <Ionicons name="mail" size={16} color="#666" />
                              <Text style={styles.clienteDetailText}>{profissionalSelecionado.email}</Text>
                            </View>
                          </View>
                        )}
                        
                        {(profissionalSelecionado.cidade || profissionalSelecionado.estado) && (
                          <View style={styles.clienteDetails}>
                            <View style={styles.clienteDetailItem}>
                              <Ionicons name="location" size={16} color="#666" />
                              <Text style={styles.clienteDetailText}>
                                {profissionalSelecionado.cidade && profissionalSelecionado.estado 
                                  ? `${profissionalSelecionado.cidade}, ${profissionalSelecionado.estado}`
                                  : profissionalSelecionado.cidade || profissionalSelecionado.estado}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>

                      {/* Avaliações do Profissional */}
                      {avaliacoesProfissional && avaliacoesProfissional.length > 0 ? (
                        <View style={styles.avaliacoesSection}>
                          <Text style={styles.avaliacoesSectionTitle}>Avaliações</Text>
                          {avaliacoesProfissional.map((avaliacao, index) => (
                            <View key={index} style={styles.avaliacaoItem}>
                              <Text style={styles.avaliacaoCategoria}>{avaliacao.categoria}</Text>
                              <View style={styles.estrelasContainerAvaliacao}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Ionicons
                                    key={i}
                                    name={i < Math.round(avaliacao.nota) ? 'star' : 'star-outline'}
                                    size={20}
                                    color={i < Math.round(avaliacao.nota) ? '#FFD700' : '#ddd'}
                                  />
                                ))}
                              </View>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <View style={styles.avaliacoesSection}>
                          <Text style={styles.avaliacoesSectionTitle}>Avaliações</Text>
                          <Text style={styles.noRatingText}>Este profissional ainda não possui avaliações.</Text>
                        </View>
                      )}

                      <TouchableOpacity
                        style={[styles.modalButton, styles.modalButtonConfirm]}
                        onPress={fecharModalProfissional}
                      >
                        <Text style={styles.modalButtonConfirmText}>Fechar</Text>
                      </TouchableOpacity>
                    </>
                  )}
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Estilos do componente usando StyleSheet
const styles = StyleSheet.create({
  // Container principal: ocupa toda a tela com fundo cinza claro
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  // Header com gradiente: fundo com cores laranja e bordas arredondadas na parte inferior
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  // Conteúdo do header: layout horizontal com itens centralizados verticalmente
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Título do header: texto grande, negrito e branco
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 16,
  },
  // Área de conteúdo: ocupa o restante da tela com padding lateral e superior
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  // Seletor de abas: container branco com bordas arredondadas e sombra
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
  // Botão de aba: layout horizontal centralizado com fundo semi-transparente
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
  // Estilo do botão de aba quando está ativo: fundo laranja
  tabButtonActive: {
    backgroundColor: '#D97904',
  },
  // Texto do botão de aba: tamanho médio, peso médio e cor laranja
  tabButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D97904',
  },
  // Estilo do texto quando a aba está ativa: cor branca
  tabButtonTextActive: {
    color: '#fff',
  },
  // Container do ScrollView: ocupa todo o espaço disponível
  scrollWrapper: {
    flex: 1,
  },
  // Container interno da lista: padding inferior para não cortar o último item
  listContainer: {
    paddingBottom: 40,
  },
  // Seção de status: espaçamento inferior entre seções
  statusSection: {
    marginBottom: 28,
  },
  // Container do título da seção: layout horizontal com ícone e texto
  statusTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  // Título da seção de status: texto grande, negrito e escuro
  statusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  // Wrapper do card: espaçamento inferior entre cards
  cardWrapper: {
    marginBottom: 14,
  },
  // Card base: layout horizontal com bordas arredondadas, padding e sombra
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
  // Estilo do card quando o serviço está aprovado: fundo branco
  cardAprovado: {
    backgroundColor: '#fff',
  },
  // Estilo do card quando o serviço está pendente: fundo amarelo claro
  cardPendente: {
    backgroundColor: '#fff5d6',
  },
  // Estilo do card quando o serviço está rejeitado: fundo branco
  cardRejeitado: {
    backgroundColor: '#fff',
  },
  // Imagem do perfil: tamanho médio com bordas arredondadas
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 14,
  },
  // Conteúdo do card: layout horizontal com espaço entre informações e botões
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Seção de informações: ocupa espaço disponível com margem direita
  infoSection: {
    flex: 1,
    marginRight: 12,
  },
  // Nome do profissional: texto médio-grande e negrito
  nome: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  // Cor de texto escuro: usado para textos principais
  textDark: {
    color: '#333',
  },
  // Cor de texto claro: usado para textos em fundos escuros
  textLight: {
    color: '#fff',
  },
  // Container de avaliações: layout horizontal com alinhamento vertical
  avaliacoesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  // Ponto indicador de avaliações: círculo pequeno
  avaliacoesDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  // Cor do ponto quando status é aprovado: verde
  dotAprovado: {
    backgroundColor: '#28a745',
  },
  // Cor do ponto quando status é rejeitado: vermelho
  dotRejeitado: {
    backgroundColor: '#dc3545',
  },
  // Cor do ponto quando status é pendente: amarelo
  dotPendente: {
    backgroundColor: '#d69c2f',
  },
  // Texto de avaliações: tamanho pequeno com opacidade reduzida
  avaliacoesText: {
    fontSize: 12,
    opacity: 0.8,
  },
  // Container de estrelas: layout horizontal com pequeno espaçamento
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  // Container de botões: alinhamento à direita com espaçamento vertical
  buttonsContainer: {
    alignItems: 'flex-end',
    gap: 10,
  },
  // Badge de status: layout horizontal centralizado com padding e bordas arredondadas
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  // Cor do badge quando status é aprovado: verde
  badgeAprovado: {
    backgroundColor: '#28a745',
  },
  // Cor do badge quando status é rejeitado: vermelho
  badgeRejeitado: {
    backgroundColor: '#dc3545',
  },
  // Cor do badge quando status é pendente: amarelo
  badgePendente: {
    backgroundColor: '#d69c2f',
  },
  // Texto do badge: branco, pequeno e negrito
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  // Botão secundário: layout horizontal com fundo branco e bordas arredondadas
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  // Texto do botão secundário: cor laranja, pequeno e peso médio
  secondaryButtonText: {
    color: '#D97904',
    fontSize: 12,
    fontWeight: '600',
  },
  // Card de serviço solicitado: layout horizontal com fundo branco, sombra e espaçamento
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
  // Imagem do serviço solicitado: tamanho médio com bordas arredondadas
  solicitadoImage: {
    width: 60,
    height: 60,
    borderRadius: 14,
  },
  // Informações do serviço solicitado: ocupa espaço disponível
  solicitadoInfo: {
    flex: 1,
  },
  // Nome do profissional no card solicitado: texto médio-grande e negrito
  solicitadoProfissional: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  // Especialidade no card solicitado: texto médio em cinza
  solicitadoEspecialidade: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  // Data no card solicitado: texto pequeno em cinza claro
  solicitadoData: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  // Container para informações de contato
  contatoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 4,
  },
  // Texto do contato: cor laranja, médio
  contatoText: {
    fontSize: 13,
    color: '#D97904',
    fontWeight: '600',
  },
  // Container para status pendente
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 4,
  },
  // Texto de status: cinza, médio
  statusText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  // Container vazio: centralizado vertical e horizontalmente com espaçamento vertical
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  // Título do estado vazio: texto médio, peso médio e escuro
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  // Subtítulo do estado vazio: texto pequeno em cinza, centralizado com padding horizontal
  emptySubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  // Botão de avaliar: estilo laranja similar ao badge
  avaliarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#D97904',
  },
  // Texto do botão de avaliar: branco, pequeno e negrito
  avaliarButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#28a745',
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  // Container de botões para serviços solicitados
  solicitadoButtonsContainer: {
    alignItems: 'flex-end',
    gap: 8,
  },
  // Estilo para especialidade/categoria do profissional no modal
  clienteEspecialidade: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  // Texto para quando não há avaliações
  noRatingText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  // Overlay do modal: fundo escuro semi-transparente
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  // Conteúdo do modal: fundo branco com bordas arredondadas
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  // Header do modal: layout horizontal com espaço entre itens
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  // Lado esquerdo do header do modal
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  // Título do modal: texto grande e negrito
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  // Subtítulo do modal: nome do profissional
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    fontWeight: '600',
  },
  // Botão de fechar do modal
  closeButton: {
    padding: 4,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  // Lista de avaliações no modal
  avaliacoesList: {
    maxHeight: 300,
  },
  // Categoria de avaliação: espaçamento vertical
  categoriaAvaliacao: {
    marginBottom: 24,
  },
  // Label da categoria: texto médio e escuro
  categoriaLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  // Container de estrelas: layout horizontal com espaçamento
  estrelasContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  // Container de botões do modal: layout horizontal com espaçamento
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  // Botão base do modal: flexível com padding e bordas arredondadas
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Botão cancelar: fundo cinza claro
  modalButtonCancel: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  // Botão confirmar: fundo laranja
  modalButtonDenunciar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#dc3545',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  modalButtonDenunciarText: {
    color: '#dc3545',
    fontWeight: '600',
    fontSize: 16,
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
  // Texto do botão cancelar: cinza escuro
  modalButtonCancelText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  // Texto do botão confirmar: branco
  modalButtonConfirmText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Área tocável do overlay para fechar o modal
  modalOverlayTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  // Conteúdo do modal de cliente: scrollável
  modalContentCliente: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '85%',
    zIndex: 1,
  },
  modalContentClienteInner: {
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    maxHeight: '85%',
    opacity: 1,
  },
  modalContentClienteScroll: {
    padding: 24,
  },
  // Card de informações do cliente
  clienteInfoCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  // Imagem do cliente
  clienteImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#D97904',
    marginBottom: 16,
  },
  // Nome do cliente
  clienteNome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  // Container de detalhes do cliente
  clienteDetails: {
    width: '100%',
    gap: 12,
  },
  // Item de detalhe do cliente
  clienteDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Texto de detalhe do cliente
  clienteDetailText: {
    fontSize: 14,
    color: '#666',
  },
  // Seção de avaliações
  avaliacoesSection: {
    marginBottom: 24,
  },
  // Título da seção de avaliações
  avaliacoesSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  // Item de avaliação
  avaliacaoItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  // Categoria da avaliação
  avaliacaoCategoria: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  // Container de estrelas na avaliação
  estrelasContainerAvaliacao: {
    flexDirection: 'row',
    gap: 4,
  },
});
