import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useProfissionais, useUsuarios } from '../hooks/useFirebase';

// Componente principal da tela de gerenciamento de serviços
export default function ServicesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarProfissionais, atualizarProfissional } = useProfissionais();
  const { buscarPerfilUsuario } = useUsuarios();

  // Estado com os serviços do profissional
  const [servicosProfissional, setServicosProfissional] = useState<string[]>([]);
  // Estado para o novo serviço sendo digitado
  const [novoServico, setNovoServico] = useState('');
  // Estado de carregamento
  const [loading, setLoading] = useState(true);
  // Estado de salvamento
  const [salvando, setSalvando] = useState(false);

  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Carrega os serviços do profissional
  const carregarServicos = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // Busca o perfil do profissional no Firestore
      const resultado = await buscarProfissionais();
      
      if (resultado.success && resultado.data) {
        // Encontra o profissional pelo userId
        const profissional = resultado.data.find((p: any) => p.userId === user.uid);
        
        if (profissional) {
          // Se o profissional tem uma lista de serviços, usa ela
          // Caso contrário, usa a especialidade como serviço único
          if (profissional.servicos && Array.isArray(profissional.servicos)) {
            setServicosProfissional(profissional.servicos);
          } else if (profissional.especialidade) {
            setServicosProfissional([profissional.especialidade]);
          }
        }
      }
    } catch (error) {
      console.warn('Erro ao carregar serviços:', error);
    } finally {
      setLoading(false);
    }
  }, [user, buscarProfissionais]);

  // Carrega os serviços quando o componente monta
  useEffect(() => {
    carregarServicos();

    // Animações de entrada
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
  }, [fadeAnim, slideAnim, carregarServicos]);

  // Capitaliza a primeira letra de cada palavra
  const capitalizarServico = (texto: string): string => {
    return texto
      .trim()
      .toLowerCase()
      .split(' ')
      .map((palavra) => palavra.charAt(0).toUpperCase() + palavra.slice(1))
      .join(' ');
  };

  // Adiciona um novo serviço
  const adicionarServico = () => {
    const servico = capitalizarServico(novoServico);
    
    if (!servico) {
      Alert.alert('Atenção', 'Digite um nome para o serviço');
      return;
    }

    if (servicosProfissional.includes(servico)) {
      Alert.alert('Atenção', 'Este serviço já foi adicionado');
      setNovoServico('');
      return;
    }

    setServicosProfissional((prev) => [...prev, servico]);
    setNovoServico('');
  };

  // Remove um serviço
  const removerServico = (servico: string) => {
    setServicosProfissional((prev) => prev.filter((s) => s !== servico));
  };

  // Salva os serviços no Firebase
  const salvarServicos = async () => {
    if (!user) {
      Alert.alert('Erro', 'Usuário não autenticado');
      return;
    }

    if (servicosProfissional.length === 0) {
      Alert.alert('Atenção', 'Selecione pelo menos um serviço');
      return;
    }

    setSalvando(true);

    try {
      // Busca o profissional pelo userId
      const resultado = await buscarProfissionais();
      
      if (resultado.success && resultado.data) {
        const profissional = resultado.data.find((p: any) => p.userId === user.uid);
        
        if (profissional) {
          // Atualiza o profissional com a lista de serviços
          const resultadoUpdate = await atualizarProfissional(profissional.id, {
            servicos: servicosProfissional,
            especialidade: servicosProfissional[0], // Mantém compatibilidade
            atualizadoEm: new Date(),
          });

          if (resultadoUpdate.success) {
            Alert.alert('Sucesso', 'Serviços atualizados com sucesso!');
            router.back();
          } else {
            Alert.alert('Erro', resultadoUpdate.error || 'Erro ao salvar serviços');
          }
        } else {
          Alert.alert('Erro', 'Profissional não encontrado. Faça o cadastro primeiro.');
        }
      } else {
        Alert.alert('Erro', 'Erro ao buscar dados do profissional');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao salvar serviços');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <Animated.View
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>Meus Serviços</Text>
            <Text style={styles.headerSubtitle}>
              Gerencie os serviços que você oferece
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Serviços Selecionados */}
          {servicosProfissional.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Serviços Selecionados</Text>
              <Text style={styles.sectionSubtitle}>
                {servicosProfissional.length} serviço{servicosProfissional.length > 1 ? 's' : ''} selecionado{servicosProfissional.length > 1 ? 's' : ''}
              </Text>
              <View style={styles.selectedServicesContainer}>
                {servicosProfissional.map((servico) => (
                  <TouchableOpacity
                    key={servico}
                    style={styles.selectedServiceChip}
                    onPress={() => removerServico(servico)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.selectedServiceText}>{servico}</Text>
                    <Ionicons name="close-circle" size={20} color="#fff" />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Adicionar Novo Serviço */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Adicionar Serviço</Text>
            <Text style={styles.sectionSubtitle}>
              Digite o nome do serviço que você oferece
            </Text>
            <View style={styles.addServiceContainer}>
              <TextInput
                style={styles.addServiceInput}
                placeholder="Ex: Eletricista, Calheiro, Pintor..."
                placeholderTextColor="#999"
                value={novoServico}
                onChangeText={setNovoServico}
                onSubmitEditing={adicionarServico}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={adicionarServico}
                activeOpacity={0.8}
              >
                <Ionicons name="add-circle" size={24} color="#fff" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Botão Salvar */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveButton, salvando && styles.saveButtonDisabled]}
            onPress={salvarServicos}
            disabled={salvando}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>
              {salvando ? 'Salvando...' : 'Salvar Serviços'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTexts: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 6,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 16,
  },
  selectedServicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  selectedServiceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D97904',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  selectedServiceText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  addServiceContainer: {
    gap: 12,
  },
  addServiceInput: {
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#e9ecef',
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97904',
    paddingVertical: 14,
    borderRadius: 15,
    gap: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97904',
    paddingVertical: 16,
    borderRadius: 15,
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

