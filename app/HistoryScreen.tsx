// Importações de bibliotecas externas e componentes do React Native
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
    status: 'rejeitado',
    imagem: require('../assets/calheiro.jpg'),
  },
];

// Componente principal da tela de histórico
// Exibe os serviços prestados e solicitados pelo usuário
export default function HistoryScreen() {
  // Hook para navegação entre telas
  const router = useRouter();
  
  // Estado que controla qual aba está ativa: 'prestados' ou 'solicitados'
  const [abaAtiva, setAbaAtiva] = useState<'prestados' | 'solicitados'>('prestados');
  
  // Estado que armazena a lista de serviços prestados (dados mockados)
  const [servicosPrestados] = useState<ServicoPrestado[]>(servicosPrestadosMock);
  
  // Estado que armazena a lista de serviços solicitados (dados mockados)
  const [servicosSolicitados] = useState<ServicoSolicitado[]>(servicosSolicitadosMock);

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

  // Separa os serviços prestados por status (aprovado, pendente, rejeitado)
  // Usa useMemo para evitar recalcular a cada render
  const separarServicosPrestados = useMemo(() => {
    return {
      aprovado: servicosPrestados.filter((servico) => servico.status === 'aprovado'),
      pendente: servicosPrestados.filter((servico) => servico.status === 'pendente'),
      rejeitado: servicosPrestados.filter((servico) => servico.status === 'rejeitado'),
    };
  }, [servicosPrestados]);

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

  // Função que retorna o texto do badge baseado no status
  // Retorna o texto no singular para exibir no badge do card
  const getBadgeText = (status: StatusServico) => {
    if (status === 'aprovado') return 'Aprovado';
    if (status === 'rejeitado') return 'Rejeitado';
    return 'Pendente';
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
  // Para serviços rejeitados, usa texto claro; para outros, texto escuro
  const getTextColor = (status: StatusServico) => {
    if (status === 'rejeitado') return styles.textLight;
    return styles.textDark;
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
        {/* Imagem do perfil do profissional */}
        <Image source={servico.imagem} style={styles.profileImage} />
        
        <View style={styles.cardContent}>
          {/* Seção com informações do profissional */}
          <View style={styles.infoSection}>
            {/* Nome do profissional */}
            <Text style={[styles.nome, getTextColor(servico.status)]}>{servico.nome}</Text>
            
            {/* Container com número de avaliações e ponto indicador */}
            <View style={styles.avaliacoesContainer}>
              <View style={[styles.avaliacoesDot, getDotStyle(servico.status)]} />
              <Text style={[styles.avaliacoesText, getTextColor(servico.status)]}>
                {servico.avaliacoes} avaliações
              </Text>
            </View>
            
            {/* Container com estrelas de avaliação */}
            <View style={styles.starsContainer}>
              {renderStars(servico.rating)}
            </View>
          </View>
          
          {/* Container com botões: badge de status e botão de detalhes */}
          <View style={styles.buttonsContainer}>
            {/* Badge que exibe o status do serviço */}
            <View style={getBadgeStyle(servico.status)}>
              <Ionicons name="checkmark-circle" size={16} color="#fff" />
              <Text style={styles.badgeText}>{getBadgeText(servico.status)}</Text>
            </View>
            
            {/* Botão para ver detalhes do serviço */}
            <TouchableOpacity style={styles.secondaryButton}>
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
        <Image source={servico.imagem} style={styles.solicitadoImage} />

        {/* Seção com informações do serviço solicitado */}
        <View style={styles.solicitadoInfo}>
          {/* Nome do profissional */}
          <Text style={styles.solicitadoProfissional}>{servico.profissional}</Text>
          {/* Especialidade do profissional */}
          <Text style={styles.solicitadoEspecialidade}>{servico.especialidade}</Text>
          {/* Data do serviço */}
          <Text style={styles.solicitadoData}>{servico.data}</Text>
        </View>

        {/* Badge que exibe o status do serviço */}
        <View style={getBadgeStyle(servico.status)}>
          <Ionicons name="checkmark-circle" size={16} color="#fff" />
          <Text style={styles.badgeText}>{getBadgeText(servico.status)}</Text>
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
            {/* Itera sobre os status (aprovado, pendente, rejeitado) */}
            {(['aprovado', 'pendente', 'rejeitado'] as StatusServico[]).map((status) => {
              const lista = separarServicosPrestados[status];
              // Se não houver serviços com este status, não renderiza nada
              if (!lista.length) {
                return null;
              }

              return (
                <View key={status} style={styles.statusSection}>
                  {/* Título da seção baseado no status */}
                  <Text style={styles.statusTitle}>{getTituloStatus(status)}</Text>
                  {/* Renderiza cada card de serviço prestado */}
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
          // Se a aba ativa for "solicitados", renderiza serviços solicitados
          <ScrollView
            style={styles.scrollWrapper}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Verifica se há serviços solicitados */}
            {servicosSolicitados.length === 0 ? (
              // Se não houver serviços, exibe mensagem vazia
              <View style={styles.emptyContainer}>
                <Ionicons name="leaf-outline" size={42} color="#ccc" />
                <Text style={styles.emptyTitle}>Nenhum serviço solicitado ainda</Text>
                <Text style={styles.emptySubtitle}>
                  Quando você contratar um profissional, ele aparecerá aqui.
                </Text>
              </View>
            ) : (
              // Se houver serviços, renderiza cada card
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
    fontSize: 14,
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
  // Título da seção de status: texto grande, negrito e escuro
  statusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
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
  // Estilo do card quando o serviço está rejeitado: fundo vermelho claro
  cardRejeitado: {
    backgroundColor: '#f8d7da',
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
});
