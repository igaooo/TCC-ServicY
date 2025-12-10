import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../hooks/useFirebase';
import ForgotPasswordModal from './ForgotPasswordModal';

// Componente da tela de login
// Permite que usuários autenticados façam login na aplicação
export default function LoginScreen() {
  const router = useRouter();
  const { login, isInitialized } = useAuth();
  
  // Estados do formulário de login
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Função principal que processa o login do usuário
  const handleLogin = async () => {
    // Modo de teste: permite entrar sem Firebase (para desenvolvimento)
    if (!isInitialized) {
      router.replace('/HomeScreen');
      return;
    }

    // Validação de campos obrigatórios
    if (!email || !senha) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    setIsLoading(true);
    
    try {
      // Autentica o usuário no Firebase
      const resultado = await login(email, senha);
      
      if (resultado.success) {
        Alert.alert('Sucesso', 'Login realizado com sucesso!', [
          { text: 'OK', onPress: () => router.replace('/HomeScreen') }
        ]);
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao fazer login');
      }
    } catch {
      Alert.alert('Erro', 'Erro inesperado ao fazer login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#fff', '#fef3eb']} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/Logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        
        <View style={styles.header}>
          <Text style={styles.titulo}>Bem-vindo</Text>
          <Text style={styles.subtitulo}>
            Entre com sua conta para continuar
          </Text>
        </View>

      <TextInput
        style={styles.input}
        placeholder="Digite seu e-mail"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={!isLoading}
      />

      <View style={styles.senhaContainer}>
        <TextInput
          style={styles.inputSenha}
          placeholder="Digite sua senha"
          placeholderTextColor="#999"
          secureTextEntry={!mostrarSenha}
          value={senha}
          onChangeText={setSenha}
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

     <TouchableOpacity
        style={[styles.botaoLogin, isLoading && styles.botaoLoginDisabled]}
        onPress={handleLogin}
        disabled={isLoading}
        >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botaoTexto}>
            {isInitialized ? 'Login' : 'Entrar (Modo Teste)'}
          </Text>
        )}
    </TouchableOpacity>

    {!isInitialized && (
      <TouchableOpacity
        style={styles.botaoTeste}
        onPress={() => router.replace('/HomeScreen')}
      >
        <Text style={styles.botaoTesteTexto}>Continuar sem login →</Text>
      </TouchableOpacity>
    )}

      <TouchableOpacity onPress={() => setShowForgotModal(true)}>
        <Text style={styles.esqueceu}>Esqueceu sua senha?</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/RegisterScreen')}>
        <Text style={styles.cadastro}>Não tem uma conta? Cadastre-se</Text>
      </TouchableOpacity>

      <ForgotPasswordModal
        visible={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 150,
    height: 150,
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
    marginBottom: 24,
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
  botaoLogin: {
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
  botaoLoginDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  botaoTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  esqueceu: {
    color: '#D97904',
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 16,
    fontWeight: '500',
  },
  cadastro: {
    color: '#D97904',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  botaoTeste: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  botaoTesteTexto: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
});
