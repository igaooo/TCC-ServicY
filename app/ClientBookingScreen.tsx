import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useAgendamentos } from '../hooks/useFirebase';

export default function ClientBookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const { buscarHorariosDisponiveis, criarAgendamento, loading } = useAgendamentos();

  const profissionalId = (params.profissionalId as string) || '';
  const profissionalNome = (params.profissionalNome as string) || 'Profissional';

  const [dataSelecionada, setDataSelecionada] = useState<Date>(new Date());
  const [horariosDisponiveis, setHorariosDisponiveis] = useState<Date[]>([]);
  const [horarioSelecionado, setHorarioSelecionado] = useState<Date | null>(null);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [servico, setServico] = useState('');
  const [descricao, setDescricao] = useState('');
  const [endereco, setEndereco] = useState('');
  const [duracaoMinutos, setDuracaoMinutos] = useState('60');
  const [criando, setCriando] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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
  }, []);

  useEffect(() => {
    if (profissionalId) {
      carregarHorarios();
    }
  }, [profissionalId, dataSelecionada]);

  const carregarHorarios = async () => {
    if (!profissionalId) return;

    setCarregandoHorarios(true);
    setHorarioSelecionado(null);
    try {
      const resultado = await buscarHorariosDisponiveis(profissionalId, dataSelecionada);
      if (resultado.success && resultado.data) {
        setHorariosDisponiveis(resultado.data);
      } else {
        setHorariosDisponiveis([]);
      }
    } catch (error) {
      console.error('Erro ao carregar horários:', error);
      setHorariosDisponiveis([]);
    } finally {
      setCarregandoHorarios(false);
    }
  };

  const avancarData = () => {
    const novaData = new Date(dataSelecionada);
    novaData.setDate(novaData.getDate() + 1);
    setDataSelecionada(novaData);
  };

  const retrocederData = () => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const novaData = new Date(dataSelecionada);
    novaData.setDate(novaData.getDate() - 1);
    
    if (novaData >= hoje) {
      setDataSelecionada(novaData);
    }
  };

  const formatarHorario = (data: Date) => {
    return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const dataFormatada = dataSelecionada.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleAgendar = async () => {
    if (!user?.uid) {
      Alert.alert('Erro', 'Você precisa estar logado para agendar');
      return;
    }

    if (!horarioSelecionado) {
      Alert.alert('Atenção', 'Por favor, selecione um horário');
      return;
    }

    const duracao = parseInt(duracaoMinutos);
    if (isNaN(duracao) || duracao < 15) {
      Alert.alert('Erro', 'Duração mínima de 15 minutos');
      return;
    }

    setCriando(true);
    try {
      const resultado = await criarAgendamento({
        profissionalId,
        clienteId: user.uid,
        dataHora: horarioSelecionado,
        duracaoMinutos: duracao,
        servico: servico.trim() || undefined,
        descricao: descricao.trim() || undefined,
        endereco: endereco.trim() || undefined,
      });

      if (resultado.success) {
        Alert.alert(
          'Agendamento Criado!',
          'Seu agendamento foi criado com sucesso. Você receberá lembretes antes do horário marcado.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao criar agendamento');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao criar agendamento');
    } finally {
      setCriando(false);
    }
  };

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const podeRetroceder = dataSelecionada > hoje;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agendar Serviço</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={20} color="#D97904" />
            <Text style={styles.infoText}>
              Agendando com: <Text style={styles.infoBold}>{profissionalNome}</Text>
            </Text>
          </View>

          {/* Seletor de Data */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data</Text>
            <View style={styles.dateSelector}>
              <TouchableOpacity
                onPress={retrocederData}
                style={[styles.dateButton, !podeRetroceder && styles.dateButtonDisabled]}
                disabled={!podeRetroceder}
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color={podeRetroceder ? '#D97904' : '#ccc'}
                />
              </TouchableOpacity>
              <View style={styles.dateDisplay}>
                <Text style={styles.dateText}>{dataFormatada}</Text>
              </View>
              <TouchableOpacity onPress={avancarData} style={styles.dateButton}>
                <Ionicons name="chevron-forward" size={24} color="#D97904" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Horários Disponíveis */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Horários Disponíveis</Text>
            {carregandoHorarios ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#D97904" />
                <Text style={styles.loadingText}>Carregando horários...</Text>
              </View>
            ) : horariosDisponiveis.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="time-outline" size={48} color="#ccc" />
                <Text style={styles.emptyText}>
                  Nenhum horário disponível para esta data
                </Text>
                <Text style={styles.emptySubtext}>
                  Tente selecionar outra data ou entre em contato com o profissional
                </Text>
              </View>
            ) : (
              <View style={styles.horariosGrid}>
                {horariosDisponiveis.map((horario, index) => {
                  const selecionado = horarioSelecionado?.getTime() === horario.getTime();
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.horarioButton,
                        selecionado && styles.horarioButtonSelected,
                      ]}
                      onPress={() => setHorarioSelecionado(horario)}
                    >
                      <Text
                        style={[
                          styles.horarioText,
                          selecionado && styles.horarioTextSelected,
                        ]}
                      >
                        {formatarHorario(horario)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* Informações do Serviço */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações do Serviço</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tipo de Serviço (opcional)</Text>
              <TextInput
                style={styles.input}
                value={servico}
                onChangeText={setServico}
                placeholder="Ex: Instalação elétrica, Reparo hidráulico..."
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Duração estimada (minutos)</Text>
              <TextInput
                style={styles.input}
                value={duracaoMinutos}
                onChangeText={setDuracaoMinutos}
                placeholder="60"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Endereço (opcional)</Text>
              <TextInput
                style={styles.input}
                value={endereco}
                onChangeText={setEndereco}
                placeholder="Onde será realizado o serviço?"
                placeholderTextColor="#999"
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descrição/Observações (opcional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={descricao}
                onChangeText={setDescricao}
                placeholder="Descreva o serviço necessário..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Botão Agendar */}
          <TouchableOpacity
            style={[
              styles.bookButton,
              (!horarioSelecionado || criando || loading) && styles.bookButtonDisabled,
            ]}
            onPress={handleAgendar}
            disabled={!horarioSelecionado || criando || loading}
          >
            {criando || loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="calendar" size={20} color="#fff" />
                <Text style={styles.bookButtonText}>Confirmar Agendamento</Text>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  content: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e7f3ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#D97904',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#004085',
  },
  infoBold: {
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  dateButton: {
    padding: 8,
  },
  dateButtonDisabled: {
    opacity: 0.5,
  },
  dateDisplay: {
    flex: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  horariosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  horarioButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    minWidth: 100,
    alignItems: 'center',
  },
  horarioButtonSelected: {
    backgroundColor: '#D97904',
    borderColor: '#D97904',
  },
  horarioText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  horarioTextSelected: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97904',
    paddingVertical: 18,
    borderRadius: 15,
    marginTop: 8,
    gap: 8,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bookButtonDisabled: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  bookButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

