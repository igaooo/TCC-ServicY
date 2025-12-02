import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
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
import { useAuth, useUsuarios } from '../hooks/useFirebase';

// Componente da tela de perfil do usuário
// Permite visualizar e editar informações pessoais
export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();
  const { buscarPerfilUsuario, atualizarPerfilUsuario, excluirPerfilUsuario } = useUsuarios();
  
  // Estados dos campos do perfil
  const [nome, setNome] = useState('');
  const [celular, setCelular] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [endereco, setEndereco] = useState('');
  const [imagem, setImagem] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [carregandoPerfil, setCarregandoPerfil] = useState(true);

  // Refs para controlar o foco entre campos
  const nomeRef = useRef<TextInput>(null);
  const celularRef = useRef<TextInput>(null);
  const enderecoRef = useRef<TextInput>(null);

  // Referências para animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const imageScaleAnim = useRef(new Animated.Value(0.8)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;
  const cameraScaleAnim = useRef(new Animated.Value(1)).current;

  // Função que carrega os dados do perfil do usuário do Firestore
  const carregarPerfilUsuario = React.useCallback(async () => {
    // Aguarda o carregamento da autenticação
    if (authLoading) {
      return;
    }

    // Redireciona para login se não houver usuário
    if (!user) {
      router.replace('/LoginScreen');
      return;
    }

    setCarregandoPerfil(true);
    const resultado = await buscarPerfilUsuario(user.uid);
    
    if (resultado.success && resultado.data) {
      // Preenche os campos com dados do Firestore
      const perfil = resultado.data as any;
      setNome(perfil.nome || '');
      setCelular(perfil.telefone || '');
      setEndereco(perfil.endereco || '');
      setImagem(perfil.fotoPerfil || null);
    } else {
      // Fallback: usa dados do Firebase Auth se não encontrar perfil
      setNome(user.displayName || '');
      setCelular('');
      setEndereco('');
    }
    
    setCarregandoPerfil(false);
  }, [user, authLoading, buscarPerfilUsuario, router]);

  // Carrega o perfil do usuário quando o componente monta ou quando o usuário muda
  useEffect(() => {
    carregarPerfilUsuario();
  }, [carregarPerfilUsuario]);

  useEffect(() => {
    // Animação de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(imageScaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Função que abre o seletor de imagens para escolher foto de perfil
  const escolherImagem = async () => {
    // Animação visual do botão da câmera
    Animated.sequence([
      Animated.timing(cameraScaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(cameraScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Abre o seletor de imagens do dispositivo
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Foto quadrada
      quality: 1,
    });

    if (!resultado.canceled) {
      setImagem(resultado.assets[0].uri);
      // Animação visual quando a imagem é alterada
      Animated.sequence([
        Animated.timing(imageScaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(imageScaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  // Função que salva as alterações do perfil no Firestore
  const salvarPerfil = async () => {
    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    // Validação do nome obrigatório
    if (!nome.trim()) {
      Alert.alert('Erro', 'Nome é obrigatório');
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
      // Prepara os dados para atualização
      const dadosAtualizacao = {
        nome: nome.trim(),
        telefone: celular.trim(),
        endereco: endereco.trim(),
        fotoPerfil: imagem,
        atualizadoEm: new Date()
      };

      // Atualiza o perfil no Firestore
      const resultado = await atualizarPerfilUsuario(user.uid, dadosAtualizacao);
      
      if (resultado.success) {
        Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao atualizar perfil');
      }
    } catch {
      Alert.alert('Erro', 'Erro inesperado ao salvar perfil');
    } finally {
      setSalvando(false);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive',
          onPress: async () => {
            const resultado = await logout();
            if (resultado.success) {
              router.replace('/LoginScreen');
            } else {
              Alert.alert('Erro', resultado.error || 'Erro ao fazer logout');
            }
          }
        }
      ]
    );
  };

  const handleExcluirPerfil = async () => {
    if (!user) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    Alert.alert(
      'Excluir Perfil',
      'Tem certeza que deseja excluir seu perfil? Esta ação não pode ser desfeita e todos os seus dados serão perdidos permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Exclui o perfil do Firestore
              const resultado = await excluirPerfilUsuario(user.uid);
              
              if (resultado.success) {
                // Faz logout após excluir o perfil
                const logoutResult = await logout();
                if (logoutResult.success) {
                  Alert.alert(
                    'Perfil Excluído',
                    'Seu perfil foi excluído com sucesso.',
                    [
                      {
                        text: 'OK',
                        onPress: () => router.replace('/LoginScreen')
                      }
                    ]
                  );
                } else {
                  Alert.alert('Aviso', 'Perfil excluído, mas houve erro ao fazer logout. Por favor, faça login novamente.');
                  router.replace('/LoginScreen');
                }
              } else {
                Alert.alert('Erro', resultado.error || 'Erro ao excluir perfil');
              }
            } catch {
              Alert.alert('Erro', 'Erro inesperado ao excluir perfil');
            }
          }
        }
      ]
    );
  };

  // Mostrar loading enquanto verifica autenticação
  if (authLoading || carregandoPerfil) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#D97904" />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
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
      {/* Cabeçalho */}
      <LinearGradient
        colors={['#D97904', '#ff8c42']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {carregandoPerfil ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97904" />
          <Text style={styles.loadingText}>Carregando perfil...</Text>
        </View>
      ) : (
        <>
          <LinearGradient
            colors={['#D97904', '#ff8c42']}
            style={styles.topSection}
          >
            <Animated.View
              style={[
                styles.topContent,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <Text style={styles.configureTitle}>Configure seu perfil</Text>
              <Text style={styles.configureText}>
                Atualize seu perfil para se conectar com um profissional.
              </Text>

              <View style={styles.imageWrapper}>
                <Animated.View style={{ transform: [{ scale: imageScaleAnim }] }}>
                  <Image
                    source={imagem ? { uri: imagem } : require('../assets/perfil.jpg')}
                    style={styles.profileImage}
                  />
                </Animated.View>
                <Animated.View style={{ transform: [{ scale: cameraScaleAnim }] }}>
                  <TouchableOpacity style={styles.cameraButton} onPress={escolherImagem}>
                    <Ionicons name="camera" size={20} color="#D97904" />
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </Animated.View>
          </LinearGradient>

      {/* Informações Pessoais */}
      <Animated.View 
        style={[
          styles.formSection,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <Text style={styles.sectionTitle}>Informações Pessoais</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            ref={nomeRef}
            placeholder="Ex: João Silva"
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholderTextColor="#999"
            returnKeyType="next"
            onSubmitEditing={() => celularRef.current?.focus()}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Número de Celular</Text>
          <TextInput
            ref={celularRef}
            placeholder="Ex: +5518999999999"
            keyboardType="phone-pad"
            style={styles.input}
            value={celular}
            onChangeText={setCelular}
            placeholderTextColor="#999"
            returnKeyType="next"
            onSubmitEditing={() => enderecoRef.current?.focus()}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Data de nascimento</Text>
          <TextInput
            placeholder="Ex: DD MM AAAA"
            keyboardType="numeric"
            style={styles.input}
            value={dataNascimento}
            onChangeText={setDataNascimento}
            placeholderTextColor="#999"
            returnKeyType="next"
            onSubmitEditing={() => enderecoRef.current?.focus()}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Endereço</Text>
          <TextInput
            ref={enderecoRef}
            placeholder="Ex: Rua Pedro Cavalo, X"
            style={styles.input}
            value={endereco}
            onChangeText={setEndereco}
            placeholderTextColor="#999"
            returnKeyType="done"
            onSubmitEditing={dismissKeyboard}
          />
        </View>

        <Animated.View style={{ transform: [{ scale: buttonScaleAnim }] }}>
          <TouchableOpacity 
            style={[styles.saveButton, salvando && styles.saveButtonDisabled]} 
            onPress={salvarPerfil}
            disabled={salvando}
          >
            {salvando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Salvar</Text>
            )}
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.deleteSection}>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={handleExcluirPerfil}
          >
            <Ionicons name="trash-outline" size={20} color="#dc3545" />
            <Text style={styles.deleteButtonText}>Excluir Perfil</Text>
          </TouchableOpacity>
          <Text style={styles.deleteWarning}>
            Esta ação não pode ser desfeita
          </Text>
        </View>
      </Animated.View>
        </>
      )}
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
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
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  topSection: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  topContent: {
    alignItems: 'center',
  },
  configureTitle: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  configureText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    opacity: 0.9,
  },
  imageWrapper: {
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cameraButton: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderRadius: 18,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#D97904',
  },
  formSection: {
    padding: 25,
    marginTop: -10,
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 20,
    color: '#333',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#D97904',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    padding: 16,
    color: '#000',
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  saveButton: {
    backgroundColor: '#D97904',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    marginTop: 20,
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
  deleteSection: {
    marginTop: 32,
    alignItems: 'center',
    paddingBottom: 20,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#dc3545',
    borderRadius: 15,
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 8,
  },
  deleteButtonText: {
    color: '#dc3545',
    fontWeight: '700',
    fontSize: 16,
  },
  deleteWarning: {
    marginTop: 8,
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
