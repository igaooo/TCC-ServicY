import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth, useUsuarios } from '../hooks/useFirebase';

// Componente da tela de registro de novos usuários
// Permite cadastro como pessoa física ou jurídica com validações
export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { criarPerfilUsuario } = useUsuarios();
  
  // Estados do formulário
  const [tipoPessoa, setTipoPessoa] = useState<'fisico' | 'juridico'>('fisico');
  const [mostrarModalTipo, setMostrarModalTipo] = useState(true);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Estado que armazena a análise de força da senha
  const [forcaSenha, setForcaSenha] = useState({
    score: 0,
    label: '',
    color: '#e0e0e0'
  });

  // Função que calcula a força da senha baseada em critérios (tamanho, maiúsculas, números, etc.)
  const calcularForcaSenha = (password: string) => {
    let score = 0;
    let label = '';
    let color = '#e0e0e0';

    if (password.length === 0) {
      return { score: 0, label: '', color: '#e0e0e0' };
    }

    // Critérios de força
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    // Definir label e cor baseado no score
    if (score <= 2) {
      label = 'Fraca';
      color = '#ff4444';
    } else if (score <= 4) {
      label = 'Média';
      color = '#ffaa00';
    } else {
      label = 'Forte';
      color = '#00aa44';
    }

    return { score, label, color };
  };

  // Atualiza a senha e recalcula a força automaticamente
  const handleSenhaChange = (text: string) => {
    setSenha(text);
    setForcaSenha(calcularForcaSenha(text));
  };

  // Função que formata o CPF com pontos e hífen (XXX.XXX.XXX-XX)
  const formatarCPF = (text: string) => {
    // Remove tudo que não é dígito
    const apenasNumeros = text.replace(/\D/g, '');
    
    // Limita a 11 dígitos
    const cpfLimitado = apenasNumeros.slice(0, 11);
    
    // Aplica a máscara
    if (cpfLimitado.length <= 3) {
      return cpfLimitado;
    } else if (cpfLimitado.length <= 6) {
      return `${cpfLimitado.slice(0, 3)}.${cpfLimitado.slice(3)}`;
    } else if (cpfLimitado.length <= 9) {
      return `${cpfLimitado.slice(0, 3)}.${cpfLimitado.slice(3, 6)}.${cpfLimitado.slice(6)}`;
    } else {
      return `${cpfLimitado.slice(0, 3)}.${cpfLimitado.slice(3, 6)}.${cpfLimitado.slice(6, 9)}-${cpfLimitado.slice(9, 11)}`;
    }
  };

  // Função que valida o CPF verificando dígitos verificadores
  const validarCPF = (cpf: string): boolean => {
    // Remove formatação
    const cpfLimpo = cpf.replace(/\D/g, '');
    
    // Verifica se tem 11 dígitos
    if (cpfLimpo.length !== 11) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpfLimpo)) return false;
    
    // Validação dos dígitos verificadores
    let soma = 0;
    let resto;
    
    for (let i = 1; i <= 9; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
    }
    
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpfLimpo.substring(9, 10))) return false;
    
    soma = 0;
    for (let i = 1; i <= 10; i++) {
      soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
    }
    
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpfLimpo.substring(10, 11))) return false;
    
    return true;
  };

  const handleCpfChange = (text: string) => {
    const cpfFormatado = formatarCPF(text);
    setCpf(cpfFormatado);
  };

  // Função que formata o CNPJ com pontos, barra e hífen (XX.XXX.XXX/XXXX-XX)
  const formatarCNPJ = (text: string) => {
    // Remove tudo que não é dígito
    const apenasNumeros = text.replace(/\D/g, '');
    
    // Limita a 14 dígitos
    const cnpjLimitado = apenasNumeros.slice(0, 14);
    
    // Aplica a máscara
    if (cnpjLimitado.length <= 2) {
      return cnpjLimitado;
    } else if (cnpjLimitado.length <= 5) {
      return `${cnpjLimitado.slice(0, 2)}.${cnpjLimitado.slice(2)}`;
    } else if (cnpjLimitado.length <= 8) {
      return `${cnpjLimitado.slice(0, 2)}.${cnpjLimitado.slice(2, 5)}.${cnpjLimitado.slice(5)}`;
    } else if (cnpjLimitado.length <= 12) {
      return `${cnpjLimitado.slice(0, 2)}.${cnpjLimitado.slice(2, 5)}.${cnpjLimitado.slice(5, 8)}/${cnpjLimitado.slice(8)}`;
    } else {
      return `${cnpjLimitado.slice(0, 2)}.${cnpjLimitado.slice(2, 5)}.${cnpjLimitado.slice(5, 8)}/${cnpjLimitado.slice(8, 12)}-${cnpjLimitado.slice(12, 14)}`;
    }
  };

  // Função que valida o CNPJ verificando dígitos verificadores
  const validarCNPJ = (cnpj: string): boolean => {
    // Remove formatação
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    
    // Verifica se tem 14 dígitos
    if (cnpjLimpo.length !== 14) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{13}$/.test(cnpjLimpo)) return false;
    
    // Validação dos dígitos verificadores
    let tamanho = cnpjLimpo.length - 2;
    let numeros = cnpjLimpo.substring(0, tamanho);
    const digitos = cnpjLimpo.substring(tamanho);
    let soma = 0;
    let pos = tamanho - 7;
    
    for (let i = tamanho; i >= 1; i--) {
      soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
      if (pos < 2) pos = 9;
    }
    
    let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado !== parseInt(digitos.charAt(0))) return false;
    
    tamanho = tamanho + 1;
    numeros = cnpjLimpo.substring(0, tamanho);
    soma = 0;
    pos = tamanho - 7;
    
    for (let i = tamanho; i >= 1; i--) {
      soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
      if (pos < 2) pos = 9;
    }
    
    resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
    if (resultado !== parseInt(digitos.charAt(1))) return false;
    
    return true;
  };

  const handleCnpjChange = (text: string) => {
    const cnpjFormatado = formatarCNPJ(text);
    setCnpj(cnpjFormatado);
  };

  // Função que formata o telefone automaticamente
  const formatarTelefone = (text: string) => {
    // Remove tudo que não é dígito
    const apenasNumeros = text.replace(/\D/g, '');
    
    // Limita a 11 dígitos (10 para fixo + DDD, 11 para celular + DDD)
    const telefoneLimitado = apenasNumeros.slice(0, 11);
    
    // Aplica a máscara (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    if (telefoneLimitado.length <= 2) {
      return telefoneLimitado.length > 0 ? `(${telefoneLimitado}` : telefoneLimitado;
    } else if (telefoneLimitado.length <= 6) {
      return `(${telefoneLimitado.slice(0, 2)}) ${telefoneLimitado.slice(2)}`;
    } else if (telefoneLimitado.length <= 10) {
      return `(${telefoneLimitado.slice(0, 2)}) ${telefoneLimitado.slice(2, 6)}-${telefoneLimitado.slice(6)}`;
    } else {
      return `(${telefoneLimitado.slice(0, 2)}) ${telefoneLimitado.slice(2, 7)}-${telefoneLimitado.slice(7, 11)}`;
    }
  };

  const handleTelefoneChange = (text: string) => {
    const telefoneFormatado = formatarTelefone(text);
    setTelefone(telefoneFormatado);
  };

  const handleSelecionarTipo = (tipo: 'fisico' | 'juridico') => {
    setTipoPessoa(tipo);
    setMostrarModalTipo(false);
    // Limpa os campos quando muda o tipo
    setCpf('');
    setCnpj('');
    setTelefone('');
    setCidade('');
    setEstado('');
  };

  // Função principal que processa o cadastro do novo usuário
  const handleRegister = async () => {
    // Validação de campos obrigatórios
    if (!nome || !email || !senha || !confirmarSenha) {
      Alert.alert('Erro', 'Preencha todos os campos.');
      return;
    }

    // Validação de telefone obrigatório
    if (!telefone.trim()) {
      Alert.alert('Erro', 'Preencha o telefone.');
      return;
    }

    // Validação de formato de telefone (mínimo 10 dígitos)
    const telefoneLimpo = telefone.replace(/\D/g, '');
    if (telefoneLimpo.length < 10) {
      Alert.alert('Erro', 'Por favor, informe um telefone válido (mínimo 10 dígitos).');
      return;
    }

    // Validação específica para pessoa física ou jurídica
    if (tipoPessoa === 'fisico') {
      if (!cpf) {
        Alert.alert('Erro', 'Preencha o CPF.');
        return;
      }
      if (!validarCPF(cpf)) {
        Alert.alert('Erro', 'CPF inválido. Por favor, verifique o CPF digitado.');
        return;
      }
    } else {
      if (!cnpj) {
        Alert.alert('Erro', 'Preencha o CNPJ.');
        return;
      }
      if (!validarCNPJ(cnpj)) {
        Alert.alert('Erro', 'CNPJ inválido. Por favor, verifique o CNPJ digitado.');
        return;
      }
    }

    // Validação de confirmação de senha
    if (senha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }

    // Validação de força da senha (score mínimo 3)
    if (forcaSenha.score < 3) {
      Alert.alert('Erro', 'A senha é muito fraca. Use pelo menos 8 caracteres com letras maiúsculas, minúsculas e números.');
      return;
    }

    // Validação de aceite dos termos
    if (!aceitouTermos) {
      Alert.alert('Erro', 'Você precisa aceitar os termos de uso.');
      return;
    }

    setIsLoading(true);

    try {
      // Registra o usuário no Firebase Authentication
      const resultadoAuth = await register(email, senha, nome);
      
      if (resultadoAuth.success && resultadoAuth.user) {
        // Cria o perfil completo do usuário no Firestore
        const dadosUsuario = {
          nome,
          email,
          tipoPessoa,
          // Adiciona CPF ou CNPJ dependendo do tipo de pessoa
          ...(tipoPessoa === 'fisico' 
            ? { cpf: cpf.replace(/\D/g, '') } // Remove formatação
            : { cnpj: cnpj.replace(/\D/g, '') }
          ),
          telefone: telefone.trim(),
          endereco: '',
          cidade: cidade.trim(),
          estado: estado.trim().toUpperCase(),
          fotoPerfil: '',
          atualizadoEm: new Date()
        };

        // Salva o perfil no Firestore
        const resultadoPerfil = await criarPerfilUsuario(resultadoAuth.user.uid, dadosUsuario);
        
        if (resultadoPerfil.success) {
          Alert.alert('Sucesso', 'Cadastro realizado com sucesso!', [
            { text: 'OK', onPress: () => router.replace('/(tabs)') }
          ]);
        } else {
          Alert.alert('Aviso', 'Usuário criado, mas houve erro ao criar o perfil: ' + resultadoPerfil.error);
        }
      } else {
        Alert.alert('Erro', resultadoAuth.error || 'Erro ao criar usuário');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao criar conta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#fff', '#fef3eb']} style={styles.container}>
      <Modal
        visible={mostrarModalTipo}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  tipoPessoa === 'fisico' && styles.tabActive
                ]}
                onPress={() => handleSelecionarTipo('fisico')}
              >
                <Text style={[
                  styles.tabText,
                  tipoPessoa === 'fisico' && styles.tabTextActive
                ]}>
                  Físico
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.tab,
                  tipoPessoa === 'juridico' && styles.tabActive
                ]}
                onPress={() => handleSelecionarTipo('juridico')}
              >
                <Text style={[
                  styles.tabText,
                  tipoPessoa === 'juridico' && styles.tabTextActive
                ]}>
                  Jurídico
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/Logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.titulo}>Criar Conta</Text>
            <TouchableOpacity 
              onPress={() => setMostrarModalTipo(true)}
              style={styles.botaoAlterarTipo}
              disabled={isLoading}
            >
              <Text style={styles.botaoAlterarTipoTexto}>
                {tipoPessoa === 'fisico' ? 'Físico' : 'Jurídico'}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#D97904" />
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitulo}>
            Preencha os dados abaixo para criar sua conta
          </Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder={tipoPessoa === 'fisico' ? "Digite seu nome" : "Digite o nome da empresa"}
          placeholderTextColor="#999"
          value={nome}
          onChangeText={setNome}
          editable={!isLoading}
        />

      <TextInput
        style={styles.input}
        placeholder="Digite seu e-mail"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!isLoading}
      />

      {tipoPessoa === 'fisico' ? (
        <TextInput
          style={styles.input}
          placeholder="Digite seu CPF"
          placeholderTextColor="#999"
          value={cpf}
          onChangeText={handleCpfChange}
          keyboardType="numeric"
          maxLength={14}
          editable={!isLoading}
        />
      ) : (
        <TextInput
          style={styles.input}
          placeholder="Digite o CNPJ"
          placeholderTextColor="#999"
          value={cnpj}
          onChangeText={handleCnpjChange}
          keyboardType="numeric"
          maxLength={18}
          editable={!isLoading}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Digite seu telefone"
        placeholderTextColor="#999"
        value={telefone}
        onChangeText={handleTelefoneChange}
        keyboardType="phone-pad"
        maxLength={15}
        editable={!isLoading}
      />

      <TextInput
        style={styles.input}
        placeholder="Digite sua cidade"
        placeholderTextColor="#999"
        value={cidade}
        onChangeText={setCidade}
        editable={!isLoading}
      />

      <TextInput
        style={styles.input}
        placeholder="Digite seu estado (UF)"
        placeholderTextColor="#999"
        value={estado}
        onChangeText={setEstado}
        maxLength={2}
        autoCapitalize="characters"
        editable={!isLoading}
      />

      <View style={styles.senhaContainer}>
        <TextInput
          style={styles.inputSenha}
          placeholder="Crie uma senha"
          placeholderTextColor="#999"
          secureTextEntry={!mostrarSenha}
          value={senha}
          onChangeText={handleSenhaChange}
          editable={!isLoading}
        />
        <TouchableOpacity 
          onPress={() => setMostrarSenha(!mostrarSenha)}
          disabled={isLoading}
        >
          <Ionicons 
            name={mostrarSenha ? 'eye-off' : 'eye'} 
            size={20} 
            color="#666" 
          />
        </TouchableOpacity>
      </View>

      {/* Indicador de força da senha */}
      {senha.length > 0 && (
        <View style={styles.forcaSenhaContainer}>
          <View style={styles.forcaSenhaBar}>
            <View 
              style={[
                styles.forcaSenhaFill, 
                { 
                  width: `${(forcaSenha.score / 6) * 100}%`,
                  backgroundColor: forcaSenha.color 
                }
              ]} 
            />
          </View>
          <Text style={[styles.forcaSenhaLabel, { color: forcaSenha.color }]}>
            {forcaSenha.label}
          </Text>
        </View>
      )}

      {/* Campo de confirmação de senha */}
      <View style={styles.senhaContainer}>
        <TextInput
          style={styles.inputSenha}
          placeholder="Confirme sua senha"
          placeholderTextColor="#999"
          secureTextEntry={!mostrarConfirmarSenha}
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          editable={!isLoading}
        />
        <TouchableOpacity 
          onPress={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
          disabled={isLoading}
        >
          <Ionicons 
            name={mostrarConfirmarSenha ? 'eye-off' : 'eye'} 
            size={20} 
            color="#666" 
          />
        </TouchableOpacity>
      </View>

      {/* Indicador de confirmação */}
      {confirmarSenha.length > 0 && (
        <View style={styles.confirmacaoContainer}>
          <Ionicons 
            name={senha === confirmarSenha ? 'checkmark-circle' : 'close-circle'} 
            size={20} 
            color={senha === confirmarSenha ? '#00aa44' : '#ff4444'} 
          />
          <Text style={[
            styles.confirmacaoText, 
            { color: senha === confirmarSenha ? '#00aa44' : '#ff4444' }
          ]}>
            {senha === confirmarSenha ? 'Senhas coincidem' : 'Senhas não coincidem'}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.termosContainer}
        onPress={() => setAceitouTermos(!aceitouTermos)}
        disabled={isLoading}
      >
        <View style={styles.checkbox}>
          {aceitouTermos && <View style={styles.checkboxMarcado} />}
        </View>
        <Text style={styles.termosTexto}>
          Concordo com os Termos de Serviço e Política de Privacidade
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.botaoCadastro, isLoading && styles.botaoCadastroDisabled]} 
        onPress={handleRegister}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botaoTexto}>Registrar-se</Text>
        )}
      </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('/LoginScreen')}>
          <Text style={styles.voltarLogin}>Já tem uma conta? Conecte-se</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '85%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: '#D97904',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  tabTextActive: {
    color: '#fff',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 8,
    gap: 12,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  botaoAlterarTipo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D97904',
    gap: 4,
  },
  botaoAlterarTipoTexto: {
    color: '#D97904',
    fontSize: 14,
    fontWeight: '600',
  },
  subtitulo: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    color: '#000',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  senhaContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  inputSenha: {
    flex: 1,
    paddingVertical: 18,
    color: '#000',
    fontSize: 16,
  },
  forcaSenhaContainer: {
    marginBottom: 16,
  },
  forcaSenhaBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginBottom: 8,
  },
  forcaSenhaFill: {
    height: '100%',
    borderRadius: 2,
  },
  forcaSenhaLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  confirmacaoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmacaoText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  termosContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D97904',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxMarcado: {
    width: 12,
    height: 12,
    backgroundColor: '#D97904',
    borderRadius: 3,
  },
  termosTexto: {
    fontSize: 14,
    color: '#555',
    flex: 1,
    lineHeight: 20,
  },
  botaoCadastro: {
    backgroundColor: '#D97904',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#D97904',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  botaoCadastroDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  botaoTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  voltarLogin: {
    textAlign: 'center',
    color: '#D97904',
    fontSize: 16,
    fontWeight: '500',
  },
});
