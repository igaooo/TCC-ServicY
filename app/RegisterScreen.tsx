import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function RegisterScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [forcaSenha, setForcaSenha] = useState({
    score: 0,
    label: '',
    color: '#e0e0e0'
  });

  // Função para calcular força da senha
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

  // Atualizar força da senha quando a senha mudar
  const handleSenhaChange = (text: string) => {
    setSenha(text);
    setForcaSenha(calcularForcaSenha(text));
  };

  const handleRegister = () => {
    if (!nome || !email || !senha || !confirmarSenha) {
      Alert.alert('Preencha todos os campos.');
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('As senhas não coincidem.');
      return;
    }

    if (forcaSenha.score < 3) {
      Alert.alert('A senha é muito fraca. Use pelo menos 8 caracteres com letras maiúsculas, minúsculas e números.');
      return;
    }

    if (!aceitouTermos) {
      Alert.alert('Você precisa aceitar os termos de uso.');
      return;
    }

    // Aqui você colocará a lógica real de registro com Firebase futuramente
    Alert.alert('Cadastro realizado com sucesso!');
  };

  return (
    <LinearGradient colors={['#fff', '#fef3eb']} style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/Logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      
      <View style={styles.header}>
        <Text style={styles.titulo}>Criar Conta</Text>
        <Text style={styles.subtitulo}>
          Preencha os dados abaixo para criar sua conta
        </Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Digite seu nome"
        placeholderTextColor="#999"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        style={styles.input}
        placeholder="Digite seu e-mail"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <View style={styles.senhaContainer}>
        <TextInput
          style={styles.inputSenha}
          placeholder="Crie uma senha"
          placeholderTextColor="#999"
          secureTextEntry={!mostrarSenha}
          value={senha}
          onChangeText={handleSenhaChange}
        />
        <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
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
        />
        <TouchableOpacity onPress={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}>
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
      >
        <View style={styles.checkbox}>
          {aceitouTermos && <View style={styles.checkboxMarcado} />}
        </View>
        <Text style={styles.termosTexto}>
          Concordo com os Termos de Serviço e Política de Privacidade
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botaoCadastro} onPress={handleRegister}>
        <Text style={styles.botaoTexto}>Registrar-se</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace('/LoginScreen')}>
        <Text style={styles.voltarLogin}>Já tem uma conta? Conecte-se</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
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
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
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
