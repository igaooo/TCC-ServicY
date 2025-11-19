import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { useAuth, useProfissionais } from '../hooks/useFirebase';

// Componente da tela de cadastro de profissional
// Permite que usuários se cadastrem como profissionais na plataforma
export default function ProfessionalRegistrationScreen() {
  const router = useRouter();
  const { user, isInitialized, loading: authLoading } = useAuth();
  const { adicionarProfissional } = useProfissionais();
  
  // Estados dos campos do formulário
  const [profissao, setProfissao] = useState('');
  const [telefone, setTelefone] = useState('');
  const [descricao, setDescricao] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Refs para controlar o foco entre campos do formulário
  const profissaoRef = useRef<TextInput>(null);
  const telefoneRef = useRef<TextInput>(null);
  const descricaoRef = useRef<TextInput>(null);

  // Referências para animações
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;

  // Função para fechar o teclado virtual
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  // Efeito que executa animação de entrada ao montar o componente
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  // Função principal que salva o cadastro do profissional
  const handleSalvar = async () => {
    // Validação dos campos obrigatórios
    if (!profissao.trim()) {
      Alert.alert('Erro', 'Por favor, informe sua profissão');
      return;
    }

    if (!telefone.trim()) {
      Alert.alert('Erro', 'Por favor, informe o telefone para contato');
      return;
    }

    // Validação de formato básico de telefone (mínimo 10 dígitos)
    const telefoneLimpo = telefone.replace(/\D/g, '');
    if (telefoneLimpo.length < 10) {
      Alert.alert('Erro', 'Por favor, informe um telefone válido (mínimo 10 dígitos)');
      return;
    }

    // Verifica se Firebase está inicializado
    if (!isInitialized) {
      Alert.alert(
        'Firebase Desabilitado',
        'Firebase Desabilitado.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado. Por favor, faça login primeiro.');
      return;
    }

    setSalvando(true);

    // Animação visual do botão
    Animated.sequence([
      Animated.timing(buttonScaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    try {
      // Prepara os dados do profissional para salvar no Firebase
      const dadosProfissional = {
        userId: user.uid,
        nome: user.displayName || 'Profissional',
        email: user.email || '',
        especialidade: profissao.trim(),
        categoria: profissao.trim().toLowerCase(),
        precoHora: 0, // Mantido para compatibilidade
        avaliacao: 0,
        imagem: '',
        telefone: telefone.trim(),
        descricao: descricao.trim(),
        endereco: '',
        cidade: '',
        estado: '',
        disponivel: true,
        criadoEm: new Date(),
        atualizadoEm: new Date()
      };

      // Salva no Firebase
      const resultado = await adicionarProfissional(dadosProfissional);
      
      if (resultado.success) {
        Alert.alert(
          'Sucesso!', 
          'Seu cadastro como profissional foi realizado com sucesso!',
          [
            { 
              text: 'OK', 
              onPress: () => router.replace('/HomeScreen')
            }
          ]
        );
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao salvar dados do profissional');
      }
    } catch {
      Alert.alert('Erro', 'Erro inesperado ao salvar dados');
    } finally {
      setSalvando(false);
    }
  };

  // Mostrar loading apenas se o Firebase está inicializado e ainda está carregando
  // Se Firebase não estiver inicializado, permite usar em modo teste
  if (authLoading && isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D97904" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <ScrollView 
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Seja um Profissional</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Conteúdo */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <View style={styles.iconBackground}>
                <Ionicons name="briefcase" size={40} color="#D97904" />
              </View>
            </View>

            <Text style={styles.title}>Cadastro de Profissional</Text>
            <Text style={styles.subtitle}>
              Preencha os dados abaixo para se cadastrar como profissional na plataforma
            </Text>

            {/* Aviso quando Firebase não está inicializado */}
            {!isInitialized && (
              <View style={styles.warningBox}>
                <Ionicons name="warning-outline" size={20} color="#FFA500" />
                <Text style={styles.warningText}>
                Firebase Desabilitado.
                </Text>
              </View>
            )}

            {/* Formulário */}
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Profissão *</Text>
                <TextInput
                  ref={profissaoRef}
                  style={styles.input}
                  placeholder="Ex: Eletricista, Encanador, Pintor..."
                  placeholderTextColor="#999"
                  value={profissao}
                  onChangeText={setProfissao}
                  returnKeyType="next"
                  onSubmitEditing={() => telefoneRef.current?.focus()}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Telefone para Contato *</Text>
                <TextInput
                  ref={telefoneRef}
                  style={styles.input}
                  placeholder="Ex: (11) 98765-4321"
                  placeholderTextColor="#999"
                  value={telefone}
                  onChangeText={setTelefone}
                  keyboardType="phone-pad"
                  returnKeyType="next"
                  onSubmitEditing={() => descricaoRef.current?.focus()}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Descrição</Text>
                <TextInput
                  ref={descricaoRef}
                  style={styles.textArea}
                  placeholder="Descreva suas habilidades, experiência e serviços oferecidos..."
                  placeholderTextColor="#999"
                  value={descricao}
                  onChangeText={setDescricao}
                  multiline={true}
                  numberOfLines={6}
                  textAlignVertical="top"
                  returnKeyType="done"
                  onSubmitEditing={dismissKeyboard}
                />
              </View>

              <Animated.View style={{ transform: [{ scale: buttonScaleAnim }] }}>
                <TouchableOpacity 
                  style={[styles.saveButton, salvando && styles.saveButtonDisabled]}
                  onPress={handleSalvar}
                  disabled={salvando}
                >
                  {salvando ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.saveButtonText}>Cadastrar como Profissional</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#D97904',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  textArea: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e9ecef',
    minHeight: 120,
    maxHeight: 200,
  },
  saveButton: {
    backgroundColor: '#D97904',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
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
    shadowOpacity: 0,
    elevation: 0,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA500',
    gap: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
});
