import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { useFirebaseContext } from '../config/FirebaseProvider';
import { useAuth } from '../hooks/useFirebase';

// Dados dos profissionais de exemplo
const profissionais = [
  // ELETRICISTAS
  {
    nome: "Carlos Silva",
    especialidade: "Instalações Elétricas Residenciais",
    categoria: "Eletricista",
    avaliacao: 4.8,
    numeroAvaliacoes: 127,
    telefone: "(11) 98765-4321",
    email: "carlos.silva@email.com",
    endereco: "Rua das Flores, 123",
    cidade: "São Paulo",
    estado: "SP",
    precoHora: 85,
    experienciaAnos: 8,
    descricao: "Eletricista com 8 anos de experiência em instalações residenciais e comerciais.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 8h-18h | Sáb: 8h-12h"
  },
  {
    nome: "Roberto Mendes",
    especialidade: "Manutenção Elétrica Industrial",
    categoria: "Eletricista",
    avaliacao: 4.9,
    numeroAvaliacoes: 203,
    telefone: "(21) 97654-3210",
    email: "roberto.mendes@email.com",
    endereco: "Av. Industrial, 456",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    precoHora: 120,
    experienciaAnos: 15,
    descricao: "Eletricista industrial com vasta experiência em manutenção preventiva e corretiva.",
    disponivel: true,
    horarioAtendimento: "24 horas - Plantão"
  },
  {
    nome: "João Pedro Santos",
    especialidade: "Automação Residencial",
    categoria: "Eletricista",
    avaliacao: 4.7,
    numeroAvaliacoes: 89,
    telefone: "(31) 96543-2109",
    email: "joao.santos@email.com",
    endereco: "Rua Tecnológica, 789",
    cidade: "Belo Horizonte",
    estado: "MG",
    precoHora: 95,
    experienciaAnos: 6,
    descricao: "Especialista em automação residencial e sistemas smart home.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 9h-17h"
  },
  // ENCANADORES
  {
    nome: "Paulo Ferreira",
    especialidade: "Hidráulica Residencial",
    categoria: "Encanador",
    avaliacao: 4.6,
    numeroAvaliacoes: 156,
    telefone: "(11) 95432-1098",
    email: "paulo.ferreira@email.com",
    endereco: "Rua da Água, 321",
    cidade: "São Paulo",
    estado: "SP",
    precoHora: 75,
    experienciaAnos: 10,
    descricao: "Encanador especializado em instalações hidráulicas residenciais.",
    disponivel: true,
    horarioAtendimento: "Seg-Sáb: 7h-19h"
  },
  {
    nome: "Marcos Costa",
    especialidade: "Desentupimento e Limpeza",
    categoria: "Encanador",
    avaliacao: 4.8,
    numeroAvaliacoes: 178,
    telefone: "(21) 94321-0987",
    email: "marcos.costa@email.com",
    endereco: "Av. Limpa, 654",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    precoHora: 90,
    experienciaAnos: 12,
    descricao: "Especialista em desentupimento de tubulações e limpeza de caixas d'água.",
    disponivel: true,
    horarioAtendimento: "24 horas - Emergências"
  },
  {
    nome: "André Oliveira",
    especialidade: "Instalações Prediais",
    categoria: "Encanador",
    avaliacao: 4.7,
    numeroAvaliacoes: 134,
    telefone: "(31) 93210-9876",
    email: "andre.oliveira@email.com",
    endereco: "Rua Predial, 987",
    cidade: "Belo Horizonte",
    estado: "MG",
    precoHora: 100,
    experienciaAnos: 14,
    descricao: "Encanador com experiência em instalações prediais complexas.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 8h-17h"
  },
  // PINTORES
  {
    nome: "Fernando Alves",
    especialidade: "Pintura Residencial",
    categoria: "Pintor",
    avaliacao: 4.9,
    numeroAvaliacoes: 245,
    telefone: "(11) 92109-8765",
    email: "fernando.alves@email.com",
    endereco: "Rua das Cores, 147",
    cidade: "São Paulo",
    estado: "SP",
    precoHora: 65,
    experienciaAnos: 18,
    descricao: "Pintor com vasta experiência em pintura residencial e comercial.",
    disponivel: true,
    horarioAtendimento: "Seg-Sáb: 7h-17h"
  },
  {
    nome: "Ricardo Sousa",
    especialidade: "Pintura Decorativa",
    categoria: "Pintor",
    avaliacao: 4.8,
    numeroAvaliacoes: 167,
    telefone: "(21) 91098-7654",
    email: "ricardo.sousa@email.com",
    endereco: "Av. Artística, 258",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    precoHora: 80,
    experienciaAnos: 11,
    descricao: "Especialista em pintura decorativa e efeitos especiais.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 9h-18h"
  },
  {
    nome: "José Carlos Lima",
    especialidade: "Pintura Predial",
    categoria: "Pintor",
    avaliacao: 4.6,
    numeroAvaliacoes: 198,
    telefone: "(31) 90987-6543",
    email: "jose.lima@email.com",
    endereco: "Rua Alta, 369",
    cidade: "Belo Horizonte",
    estado: "MG",
    precoHora: 70,
    experienciaAnos: 16,
    descricao: "Pintor especializado em fachadas e pintura predial em altura.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 7h-16h"
  },
  // PEDREIROS
  {
    nome: "Antonio Rodrigues",
    especialidade: "Alvenaria e Reformas",
    categoria: "Pedreiro",
    avaliacao: 4.7,
    numeroAvaliacoes: 213,
    telefone: "(11) 99876-5432",
    email: "antonio.rodrigues@email.com",
    endereco: "Rua da Construção, 741",
    cidade: "São Paulo",
    estado: "SP",
    precoHora: 80,
    experienciaAnos: 20,
    descricao: "Pedreiro experiente em reformas residenciais e comerciais.",
    disponivel: true,
    horarioAtendimento: "Seg-Sáb: 7h-17h"
  },
  {
    nome: "Sebastião Santos",
    especialidade: "Construção e Estruturas",
    categoria: "Pedreiro",
    avaliacao: 4.8,
    numeroAvaliacoes: 189,
    telefone: "(21) 98765-4329",
    email: "sebastiao.santos@email.com",
    endereco: "Av. Construtor, 852",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    precoHora: 90,
    experienciaAnos: 25,
    descricao: "Mestre de obras com vasta experiência em construções e estruturas.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 7h-18h"
  },
  // MARCENEIROS
  {
    nome: "Luiz Henrique",
    especialidade: "Móveis Planejados",
    categoria: "Marceneiro",
    avaliacao: 4.9,
    numeroAvaliacoes: 156,
    telefone: "(11) 97654-3218",
    email: "luiz.henrique@email.com",
    endereco: "Rua da Madeira, 963",
    cidade: "São Paulo",
    estado: "SP",
    precoHora: 95,
    experienciaAnos: 13,
    descricao: "Marceneiro especializado em móveis planejados sob medida.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 8h-18h | Sáb: 8h-12h"
  },
  {
    nome: "Pedro Augusto",
    especialidade: "Restauração de Móveis",
    categoria: "Marceneiro",
    avaliacao: 4.8,
    numeroAvaliacoes: 92,
    telefone: "(31) 96543-2107",
    email: "pedro.augusto@email.com",
    endereco: "Rua Antiga, 147",
    cidade: "Belo Horizonte",
    estado: "MG",
    precoHora: 85,
    experienciaAnos: 16,
    descricao: "Especialista em restauração de móveis antigos e de época.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 9h-17h"
  },
  // JARDINEIROS
  {
    nome: "Gabriel Santos",
    especialidade: "Paisagismo e Jardins",
    categoria: "Jardineiro",
    avaliacao: 4.7,
    numeroAvaliacoes: 178,
    telefone: "(11) 95432-1096",
    email: "gabriel.santos@email.com",
    endereco: "Rua Verde, 258",
    cidade: "São Paulo",
    estado: "SP",
    precoHora: 70,
    experienciaAnos: 9,
    descricao: "Jardineiro com conhecimento em paisagismo e manutenção de jardins.",
    disponivel: true,
    horarioAtendimento: "Seg-Sáb: 7h-16h"
  },
  // AR CONDICIONADO
  {
    nome: "Rafael Martins",
    especialidade: "Instalação de Ar Condicionado",
    categoria: "Ar Condicionado",
    avaliacao: 4.8,
    numeroAvaliacoes: 234,
    telefone: "(21) 94321-0985",
    email: "rafael.martins@email.com",
    endereco: "Av. Climatização, 369",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    precoHora: 110,
    experienciaAnos: 11,
    descricao: "Técnico especializado em instalação e manutenção de ar condicionado.",
    disponivel: true,
    horarioAtendimento: "Seg-Sex: 8h-18h | Sáb: 8h-13h"
  }
];

export default function SeedDataScreen() {
  const router = useRouter();
  const { db } = useFirebaseContext();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [results, setResults] = useState({ success: 0, error: 0 });
  const [limpando, setLimpando] = useState(false);

  const limparProfissionais = async () => {
    if (!db) {
      Alert.alert('Erro', 'Firebase não está configurado!');
      return;
    }

    Alert.alert(
      '⚠️ Confirmar Limpeza',
      'Deseja realmente deletar TODOS os profissionais do banco de dados? Esta ação não pode ser desfeita!',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar Tudo',
          style: 'destructive',
          onPress: async () => {
            setLimpando(true);
            setProgress('Limpando profissionais...');
            
            try {
              // Busca todos os documentos da coleção 'profissionais'
              const querySnapshot = await getDocs(collection(db, 'profissionais'));
              const total = querySnapshot.size;
              let deletados = 0;
              let erros = 0;

              // Coleta os IDs dos profissionais antes de deletar
              const profissionaisIds = querySnapshot.docs.map(doc => doc.id);
              
              // Deleta cada documento de profissional
              for (const docSnap of querySnapshot.docs) {
                try {
                  setProgress(`Deletando profissional... (${deletados + 1}/${total})`);
                  await deleteDoc(doc(db, 'profissionais', docSnap.id));
                  deletados++;
                } catch (error) {
                  console.error(`Erro ao deletar profissional ${docSnap.id}:`, error);
                  erros++;
                }
              }
              
              // Limpa também as avaliações relacionadas aos profissionais deletados
              setProgress('Limpando avaliações...');
              try {
                const avaliacoesSnapshot = await getDocs(collection(db, 'avaliacoes'));
                let avaliacoesDeletadas = 0;
                
                for (const avaliacaoDoc of avaliacoesSnapshot.docs) {
                  const avaliacaoData = avaliacaoDoc.data();
                  if (profissionaisIds.includes(avaliacaoData.profissionalId)) {
                    try {
                      await deleteDoc(doc(db, 'avaliacoes', avaliacaoDoc.id));
                      avaliacoesDeletadas++;
                    } catch (error) {
                      console.error(`Erro ao deletar avaliação ${avaliacaoDoc.id}:`, error);
                    }
                  }
                }
                
                if (avaliacoesDeletadas > 0) {
                  setProgress(`Profissionais e ${avaliacoesDeletadas} avaliações deletados`);
                }
              } catch (error) {
                console.warn('Erro ao limpar avaliações:', error);
                // Continua mesmo se houver erro ao limpar avaliações
              }

              setLimpando(false);
              setProgress('');
              
              Alert.alert(
                'Limpeza Concluída!',
                `✅ Deletados: ${deletados}\n❌ Erros: ${erros}\n📦 Total: ${total}`,
                [{ text: 'OK' }]
              );
            } catch (error: any) {
              setLimpando(false);
              setProgress('');
              Alert.alert('Erro', `Erro ao limpar dados: ${error.message}`);
            }
          }
        }
      ]
    );
  };

  const seedProfissionais = async () => {
    if (!db) {
      Alert.alert('Erro', 'Firebase não está configurado!');
      return;
    }

    if (!user?.uid) {
      Alert.alert('Erro', 'Você precisa estar logado para executar o seed!');
      return;
    }

    Alert.alert(
      'Confirmar',
      `Deseja adicionar ${profissionais.length} profissionais ao banco de dados?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            setLoading(true);
            setResults({ success: 0, error: 0 });
            let sucessos = 0;
            let erros = 0;
            let avaliacoesCriadas = 0;

            for (let i = 0; i < profissionais.length; i++) {
              const profissional = profissionais[i];
              try {
                setProgress(`Adicionando ${profissional.nome}... (${i + 1}/${profissionais.length})`);
                
                const profissionalComTimestamp = {
                  ...profissional,
                  // Adiciona userId para garantir que o usuário logado seja o "dono" do profissional
                  userId: user.uid,
                  criadoEm: new Date(),
                  atualizadoEm: new Date()
                };

                // Adiciona o profissional
                const profissionalRef = await addDoc(collection(db, 'profissionais'), profissionalComTimestamp);
                const profissionalId = profissionalRef.id;
                
                // Cria avaliações para o profissional
                // Cria cerca de 15 avaliações (proporcional ao numeroAvaliacoes, mas limitado para não criar muitos dados)
                const numAvaliacoes = Math.min(15, Math.floor(profissional.numeroAvaliacoes / 10) || 10);
                const avaliacaoMedia = profissional.avaliacao;
                
                // Gera avaliações que, em média, resultem na nota do profissional
                for (let j = 0; j < numAvaliacoes; j++) {
                  try {
                    // Variação de ±0.3 em torno da média para criar variação realista
                    const variacao = (Math.random() - 0.5) * 0.6; // -0.3 a +0.3
                    const notaBase = Math.max(1, Math.min(5, avaliacaoMedia + variacao));
                    
                    // Gera notas para cada categoria com pequena variação entre elas
                    const qualidade = Math.max(1, Math.min(5, notaBase + (Math.random() - 0.5) * 0.4));
                    const preco = Math.max(1, Math.min(5, notaBase + (Math.random() - 0.5) * 0.4));
                    const pontualidade = Math.max(1, Math.min(5, notaBase + (Math.random() - 0.5) * 0.4));
                    const tratoPessoal = Math.max(1, Math.min(5, notaBase + (Math.random() - 0.5) * 0.4));
                    
                    // Calcula nota média das categorias
                    const notaMediaCalculada = (qualidade + preco + pontualidade + tratoPessoal) / 4;
                    
                    // Usa o userId do usuário autenticado (conforme regras do Firestore)
                    // Isso permite que as avaliações sejam criadas corretamente
                    await addDoc(collection(db, 'avaliacoes'), {
                      profissionalId: profissionalId,
                      usuarioId: user.uid, // Usa o userId do usuário autenticado
                      nota: Math.round(notaMediaCalculada * 10) / 10, // Arredonda para 1 casa decimal
                      categorias: {
                        qualidade: Math.round(qualidade * 10) / 10,
                        preco: Math.round(preco * 10) / 10,
                        pontualidade: Math.round(pontualidade * 10) / 10,
                        tratoPessoal: Math.round(tratoPessoal * 10) / 10
                      },
                      criadoEm: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) // Data aleatória nos últimos 365 dias
                    });
                    avaliacoesCriadas++;
                  } catch (errorAvaliacao: any) {
                    console.error(`Erro ao criar avaliação ${j + 1} para ${profissional.nome}:`, errorAvaliacao);
                    // Continua mesmo se uma avaliação falhar
                  }
                }
                
                sucessos++;
                setResults({ success: sucessos, error: erros });
              } catch (error: any) {
                console.error(`Erro ao adicionar ${profissional.nome}:`, error);
                erros++;
                setResults({ success: sucessos, error: erros });
              }
            }

            setLoading(false);
            setProgress('Concluído!');
            
            Alert.alert(
              'Seed Concluído!',
              `✅ Sucessos: ${sucessos}\n❌ Erros: ${erros}\n📦 Total: ${profissionais.length}\n⭐ Avaliações criadas: ${avaliacoesCriadas}`,
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header com botão de voltar */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Seed de Dados</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>🌱 Seed de Dados</Text>
          <Text style={styles.subtitle}>Popular banco de dados com profissionais de exemplo</Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📊 Resumo</Text>
          <Text style={styles.infoText}>• Total de profissionais: {profissionais.length}</Text>
          <Text style={styles.infoText}>• 3 Eletricistas</Text>
          <Text style={styles.infoText}>• 3 Encanadores</Text>
          <Text style={styles.infoText}>• 3 Pintores</Text>
          <Text style={styles.infoText}>• 2 Pedreiros</Text>
          <Text style={styles.infoText}>• 2 Marceneiros</Text>
          <Text style={styles.infoText}>• 1 Jardineiro</Text>
          <Text style={styles.infoText}>• 1 Técnico de Ar Condicionado</Text>
          <Text style={styles.infoText}>• Cidades: São Paulo, Rio de Janeiro e Belo Horizonte</Text>
          <Text style={styles.infoText}>• Criará avaliações de exemplo para cada profissional</Text>
        </View>

        {(loading || limpando) ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.progressText}>{progress}</Text>
            {loading && (
              <Text style={styles.resultsText}>
                ✅ Sucessos: {results.success} | ❌ Erros: {results.error}
              </Text>
            )}
          </View>
        ) : (
          <>
            <TouchableOpacity 
              style={[styles.button, styles.buttonDanger]}
              onPress={limparProfissionais}
            >
              <Text style={styles.buttonText}>🗑️ Limpar Todos os Profissionais</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.button}
              onPress={seedProfissionais}
            >
              <Text style={styles.buttonText}>🚀 Iniciar Seed</Text>
            </TouchableOpacity>
          </>
        )}

        {progress === 'Concluído!' && (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✨ Dados adicionados com sucesso!</Text>
            <Text style={styles.infoText}>
              Você pode fechar esta tela e verificar os profissionais na Home.
            </Text>
          </View>
        )}

        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Aviso</Text>
          <Text style={styles.warningText}>
            Este processo irá adicionar novos profissionais ao banco de dados.
            Execute apenas uma vez para evitar duplicatas.
          </Text>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContainer: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonDanger: {
    backgroundColor: '#FF3B30',
    shadowColor: '#FF3B30',
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  progressText: {
    marginTop: 15,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  resultsText: {
    marginTop: 10,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  successBox: {
    backgroundColor: '#4CAF50',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  successText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  warningBox: {
    backgroundColor: '#FFF3CD',
    borderRadius: 15,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA500',
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 10,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
  },
});

