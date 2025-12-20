import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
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
import { useAuth, useAgendamentos, useProfissionais } from '../hooks/useFirebase';

export default function ProfessionalAvailabilityScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { definirDisponibilidade, buscarDisponibilidade, loading } = useAgendamentos();
  const { verificarSeEhProfissional } = useProfissionais();

  const [dataSelecionada, setDataSelecionada] = useState<Date>(new Date());
  const [horaInicio, setHoraInicio] = useState('09:00');
  const [horaFim, setHoraFim] = useState('18:00');
  const [intervaloMinutos, setIntervaloMinutos] = useState('30');
  const [salvando, setSalvando] = useState(false);
  const [profissionalId, setProfissionalId] = useState<string | null>(null);
  const [disponibilidadeAtual, setDisponibilidadeAtual] = useState<any>(null);
  const [carregandoDisponibilidade, setCarregandoDisponibilidade] = useState(false);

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
    verificarEConfigurarProfissional();
  }, [user]);

  useEffect(() => {
    if (profissionalId) {
      carregarDisponibilidade();
    }
  }, [profissionalId, dataSelecionada]);

  const verificarEConfigurarProfissional = async () => {
    if (!user?.uid) return;

    const resultado = await verificarSeEhProfissional(user.uid);
    if (resultado.success && resultado.isProfessional && resultado.profissional) {
      setProfissionalId(resultado.profissional.id);
    } else {
      Alert.alert(
        'Acesso Restrito',
        'Apenas profissionais podem definir disponibilidade.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    }
  };

  const carregarDisponibilidade = async () => {
    if (!profissionalId) return;

    setCarregandoDisponibilidade(true);
    try {
      const resultado = await buscarDisponibilidade(profissionalId, dataSelecionada);
      if (resultado.success && resultado.data) {
        setDisponibilidadeAtual(resultado.data);
        setHoraInicio(resultado.data.horaInicio || '09:00');
        setHoraFim(resultado.data.horaFim || '18:00');
        setIntervaloMinutos(resultado.data.intervaloMinutos?.toString() || '30');
      } else {
        setDisponibilidadeAtual(null);
      }
    } catch (error) {
      console.error('Erro ao carregar disponibilidade:', error);
    } finally {
      setCarregandoDisponibilidade(false);
    }
  };

  const avancarData = () => {
    const novaData = new Date(dataSelecionada);
    novaData.setDate(novaData.getDate() + 1);
    setDataSelecionada(novaData);
  };

  const retrocederData = () => {
    const novaData = new Date(dataSelecionada);
    novaData.setDate(novaData.getDate() - 1);
    setDataSelecionada(novaData);
  };

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const hojeFormatado = hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const dataFormatada = dataSelecionada.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const handleSalvar = async () => {
    if (!profissionalId) {
      Alert.alert('Erro', 'ID do profissional não encontrado');
      return;
    }

    // Validação de horários
    const regexHora = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    if (!regexHora.test(horaInicio) || !regexHora.test(horaFim)) {
      Alert.alert('Erro', 'Por favor, use o formato HH:mm (ex: 09:00)');
      return;
    }

    const [horaIni, minutoIni] = horaInicio.split(':').map(Number);
    const [horaFin, minutoFin] = horaFim.split(':').map(Number);

    if (horaFin < horaIni || (horaFin === horaIni && minutoFin <= minutoIni)) {
      Alert.alert('Erro', 'A hora de fim deve ser maior que a hora de início');
      return;
    }

    const intervalo = parseInt(intervaloMinutos);
    if (isNaN(intervalo) || intervalo < 15 || intervalo > 120) {
      Alert.alert('Erro', 'O intervalo deve estar entre 15 e 120 minutos');
      return;
    }

    setSalvando(true);
    try {
      const resultado = await definirDisponibilidade(
        profissionalId,
        dataSelecionada,
        horaInicio,
        horaFim,
        true,
        intervalo
      );

      if (resultado.success) {
        Alert.alert('Sucesso', 'Disponibilidade salva com sucesso!', [
          { text: 'OK', onPress: () => carregarDisponibilidade() },
        ]);
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao salvar disponibilidade');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao salvar disponibilidade');
    } finally {
      setSalvando(false);
    }
  };

  if (carregandoDisponibilidade) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Disponibilidade</Text>
          <View style={{ width: 24 }} />
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97904" />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Definir Disponibilidade</Text>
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
          {/* Seletor de Data */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data</Text>
            <View style={styles.dateSelector}>
              <TouchableOpacity onPress={retrocederData} style={styles.dateButton}>
                <Ionicons name="chevron-back" size={24} color="#D97904" />
              </TouchableOpacity>
              <View style={styles.dateDisplay}>
                <Text style={styles.dateText}>{dataFormatada}</Text>
                {dataSelecionada.toDateString() === hoje.toDateString() && (
                  <Text style={styles.todayLabel}>Hoje</Text>
                )}
              </View>
              <TouchableOpacity onPress={avancarData} style={styles.dateButton}>
                <Ionicons name="chevron-forward" size={24} color="#D97904" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Horários */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Horário de Funcionamento</Text>
            <View style={styles.hoursRow}>
              <View style={styles.hourInputGroup}>
                <Text style={styles.label}>Início</Text>
                <TextInput
                  style={styles.hourInput}
                  value={horaInicio}
                  onChangeText={setHoraInicio}
                  placeholder="09:00"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
              <View style={styles.hourInputGroup}>
                <Text style={styles.label}>Fim</Text>
                <TextInput
                  style={styles.hourInput}
                  value={horaFim}
                  onChangeText={setHoraFim}
                  placeholder="18:00"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
            </View>
          </View>

          {/* Intervalo */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Intervalo entre Agendamentos</Text>
            <Text style={styles.sectionSubtitle}>
              Tempo mínimo entre um agendamento e outro (em minutos)
            </Text>
            <TextInput
              style={styles.intervalInput}
              value={intervaloMinutos}
              onChangeText={setIntervaloMinutos}
              placeholder="30"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            <Text style={styles.hintText}>
              Ex: 30 minutos = clientes podem agendar a cada 30 minutos (09:00, 09:30, 10:00...)
            </Text>
          </View>

          {/* Botão Salvar */}
          <TouchableOpacity
            style={[styles.saveButton, (salvando || loading) && styles.saveButtonDisabled]}
            onPress={handleSalvar}
            disabled={salvando || loading}
          >
            {salvando || loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Salvar Disponibilidade</Text>
              </>
            )}
          </TouchableOpacity>

          {disponibilidadeAtual && (
            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={20} color="#D97904" />
              <Text style={styles.infoText}>
                Disponibilidade já configurada para esta data. Atualize os horários acima e salve.
              </Text>
            </View>
          )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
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
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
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
  todayLabel: {
    fontSize: 12,
    color: '#D97904',
    marginTop: 4,
    fontWeight: '600',
  },
  hoursRow: {
    flexDirection: 'row',
    gap: 16,
  },
  hourInputGroup: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  hourInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#e9ecef',
    textAlign: 'center',
  },
  intervalInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#e9ecef',
    marginBottom: 8,
  },
  hintText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  saveButton: {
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
  saveButtonDisabled: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#D97904',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#856404',
  },
});

