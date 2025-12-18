import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useDenuncias } from '../hooks/useFirebase';

const MOTIVOS_DENUNCIA = [
  { id: 'comportamento_inadequado', label: 'Comportamento Inadequado' },
  { id: 'fraude', label: 'Fraude ou Estelionato' },
  { id: 'servico_nao_prestado', label: 'Serviço Não Prestado' },
  { id: 'preco_abusivo', label: 'Preço Abusivo' },
  { id: 'assédio', label: 'Assédio' },
  { id: 'outro', label: 'Outro' },
];

export default function ReportProfessionalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const { criarDenuncia, loading } = useDenuncias();

  const profissionalId = (params.profissionalId as string) || '';
  const profissionalNome = (params.profissionalNome as string) || 'Profissional';

  const [motivoSelecionado, setMotivoSelecionado] = useState<string>('');
  const [descricao, setDescricao] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Animações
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

  const handleEnviarDenuncia = async () => {
    if (!user?.uid) {
      Alert.alert('Erro', 'Você precisa estar logado para denunciar');
      return;
    }

    if (!motivoSelecionado) {
      Alert.alert('Atenção', 'Por favor, selecione um motivo para a denúncia');
      return;
    }

    if (!descricao.trim() || descricao.trim().length < 10) {
      Alert.alert('Atenção', 'Por favor, forneça uma descrição detalhada (mínimo 10 caracteres)');
      return;
    }

    setEnviando(true);
    try {
      const resultado = await criarDenuncia({
        denuncianteId: user.uid,
        denunciadoId: profissionalId,
        tipoDenunciado: 'profissional',
        motivo: motivoSelecionado,
        descricao: descricao.trim(),
      });

      if (resultado.success) {
        Alert.alert(
          'Denúncia Enviada',
          'Sua denúncia foi enviada com sucesso. Nossa equipe irá analisar e tomar as medidas necessárias.',
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao enviar denúncia');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao enviar denúncia');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Denunciar Profissional</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={24} color="#D97904" />
            <Text style={styles.infoText}>
              Você está denunciando: <Text style={styles.infoBold}>{profissionalNome}</Text>
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Motivo da Denúncia *</Text>
            <Text style={styles.sectionSubtitle}>
              Selecione o motivo principal da sua denúncia
            </Text>

            {MOTIVOS_DENUNCIA.map((motivo) => (
              <TouchableOpacity
                key={motivo.id}
                style={[
                  styles.motivoOption,
                  motivoSelecionado === motivo.id && styles.motivoOptionSelected,
                ]}
                onPress={() => setMotivoSelecionado(motivo.id)}
              >
                <Ionicons
                  name={motivoSelecionado === motivo.id ? 'radio-button-on' : 'radio-button-off'}
                  size={24}
                  color={motivoSelecionado === motivo.id ? '#D97904' : '#999'}
                />
                <Text
                  style={[
                    styles.motivoText,
                    motivoSelecionado === motivo.id && styles.motivoTextSelected,
                  ]}
                >
                  {motivo.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descrição Detalhada *</Text>
            <Text style={styles.sectionSubtitle}>
              Descreva o que aconteceu com o máximo de detalhes possível
            </Text>

            <TextInput
              style={styles.textArea}
              placeholder="Descreva o ocorrido..."
              multiline
              numberOfLines={8}
              value={descricao}
              onChangeText={setDescricao}
              placeholderTextColor="#999"
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>
              {descricao.length} caracteres (mínimo 10)
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, (enviando || loading) && styles.submitButtonDisabled]}
            onPress={handleEnviarDenuncia}
            disabled={enviando || loading}
          >
            {enviando || loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="flag" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>Enviar Denúncia</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.warningText}>
            <Ionicons name="warning" size={16} color="#dc3545" /> As denúncias são analisadas
            pela nossa equipe de moderação. Denúncias falsas podem resultar em ações contra sua
            conta.
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  contentContainer: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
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
    color: '#856404',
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
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  motivoOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e9ecef',
    gap: 12,
  },
  motivoOptionSelected: {
    borderColor: '#D97904',
    backgroundColor: '#fff8f0',
  },
  motivoText: {
    fontSize: 16,
    color: '#333',
  },
  motivoTextSelected: {
    color: '#D97904',
    fontWeight: '600',
  },
  textArea: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 2,
    borderColor: '#e9ecef',
    minHeight: 150,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'right',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc3545',
    paddingVertical: 18,
    borderRadius: 15,
    marginTop: 8,
    marginBottom: 16,
    gap: 8,
    shadowColor: '#dc3545',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  warningText: {
    fontSize: 12,
    color: '#dc3545',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
});

