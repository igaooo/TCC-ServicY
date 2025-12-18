/**
 * ChatScreen - Tela de Chat Individual
 * 
 * Esta tela exibe a conversa entre dois usuários (cliente e profissional).
 * Funcionalidades:
 * - Exibição de mensagens em tempo real
 * - Envio de mensagens
 * - Scroll automático para última mensagem
 * - Indicadores de leitura
 * - Marcação automática como lida ao abrir
 */

import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useMensagens, useUsuarios, useProfissionais } from '../hooks/useFirebase';
import { useFirebaseContext } from '../config/FirebaseProvider';
import { doc, onSnapshot } from 'firebase/firestore';

// Interface para mensagem formatada
interface MensagemFormatada {
  id: string;
  conversaId: string;
  remetenteId: string;
  texto: string;
  tipo?: 'texto' | 'imagem' | 'audio' | 'arquivo';
  anexoUrl?: string;
  anexoNome?: string;
  lida: boolean;
  criadoEm: Date;
  isOwn: boolean; // Se a mensagem é do próprio usuário
}

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const { 
    enviarMensagem, 
    buscarMensagens, 
    marcarComoLida,
    atualizarStatusDigitando
  } = useMensagens();
  const { buscarPerfilUsuario } = useUsuarios();
  const { verificarSeEhProfissional } = useProfissionais();
  
  // Parâmetros da rota
  const conversaId = params.conversaId as string;
  const outroUsuarioId = params.outroUsuarioId as string;
  const outroUsuarioNome = params.outroUsuarioNome as string || 'Usuário';
  const outroUsuarioTipo = params.outroUsuarioTipo as 'cliente' | 'profissional';
  
  // Estados
  const [mensagens, setMensagens] = useState<MensagemFormatada[]>([]);
  const [textoMensagem, setTextoMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  
  // Refs
  const scrollViewRef = useRef<ScrollView>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const mensagensAnterioresRef = useRef<number>(0);
  const primeiraCargaRef = useRef(true);
  const marcouComoLidaRef = useRef(false);
  const conversaAtualRef = useRef<string | null>(null);
  
  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Carrega mensagens em tempo real
  useEffect(() => {
    if (!conversaId || !user?.uid) {
      setCarregando(false);
      return;
    }

    // Se mudou de conversa, reseta flags
    if (conversaAtualRef.current !== conversaId) {
      conversaAtualRef.current = conversaId;
      primeiraCargaRef.current = true;
      marcouComoLidaRef.current = false;
      mensagensAnterioresRef.current = 0;
      setCarregando(true);
    }

    // Limpa listener anterior se existir
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    // Listener em tempo real
    const unsubscribe = buscarMensagens(conversaId, (mensagensData) => {
      const mensagensFormatadas: MensagemFormatada[] = mensagensData.map((msg: any) => ({
        id: msg.id,
        conversaId: msg.conversaId,
        remetenteId: msg.remetenteId,
        texto: msg.texto || '',
        tipo: msg.tipo || 'texto',
        anexoUrl: msg.anexoUrl,
        anexoNome: msg.anexoNome,
        lida: msg.lida || false,
        criadoEm: msg.criadoEm,
        isOwn: msg.remetenteId === user.uid,
      }));

      setMensagens(mensagensFormatadas);
      
      // Para de carregar apenas na primeira carga
      if (primeiraCargaRef.current) {
        primeiraCargaRef.current = false;
        setCarregando(false);
        
        // Marca como lida apenas uma vez quando recebe as primeiras mensagens
        if (!marcouComoLidaRef.current && mensagensFormatadas.length > 0) {
          marcouComoLidaRef.current = true;
          marcarComoLida(conversaId, user.uid).catch(console.error);
        }
      }

      // Scroll para última mensagem se houver novas
      if (mensagensFormatadas.length > mensagensAnterioresRef.current) {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
      mensagensAnterioresRef.current = mensagensFormatadas.length;
    });

    unsubscribeRef.current = unsubscribe;

    // Animações de entrada (apenas uma vez por conversa)
    if (primeiraCargaRef.current) {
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
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [conversaId, user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Envia mensagem
  const handleEnviarMensagem = async () => {
    if (!textoMensagem.trim() || !user?.uid || !conversaId) {
      return;
    }

    setEnviando(true);
    const texto = textoMensagem.trim();
    setTextoMensagem(''); // Limpa campo imediatamente para melhor UX

    const resultado = await enviarMensagem(conversaId, user.uid, texto);

    if (!resultado.success) {
      Alert.alert('Erro', resultado.error || 'Erro ao enviar mensagem');
      setTextoMensagem(texto); // Restaura texto em caso de erro
    }

    setEnviando(false);
  };

  // Formata hora da mensagem
  const formatarHora = (data: Date) => {
    return data.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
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
            <Text style={styles.headerTitle}>{outroUsuarioNome}</Text>
            <Text style={styles.headerSubtitle}>
              {outroUsuarioTipo === 'profissional' ? 'Profissional' : 'Cliente'}
            </Text>
          </View>
          <View style={styles.headerIconWrapper}>
            <Ionicons 
              name={outroUsuarioTipo === 'profissional' ? 'briefcase' : 'person'} 
              size={24} 
              color="#fff" 
            />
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
        {carregando ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#D97904" />
            <Text style={styles.loadingText}>Carregando mensagens...</Text>
          </View>
        ) : (
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            contentContainerStyle={styles.messagesContent}
            onContentSizeChange={() => {
              scrollViewRef.current?.scrollToEnd({ animated: true });
            }}
          >
            {mensagens.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="chatbubble-outline" size={48} color="#ccc" />
                <Text style={styles.emptyText}>Nenhuma mensagem ainda</Text>
                <Text style={styles.emptySubtext}>
                  Envie a primeira mensagem para começar a conversa
                </Text>
              </View>
            ) : (
              mensagens.map((mensagem) => (
                <View
                  key={mensagem.id}
                  style={[
                    styles.messageWrapper,
                    mensagem.isOwn ? styles.messageWrapperOwn : styles.messageWrapperOther,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      mensagem.isOwn ? styles.messageBubbleOwn : styles.messageBubbleOther,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        mensagem.isOwn ? styles.messageTextOwn : styles.messageTextOther,
                      ]}
                    >
                      {mensagem.texto}
                    </Text>
                    <View style={styles.messageFooter}>
                      <Text
                        style={[
                          styles.messageTime,
                          mensagem.isOwn ? styles.messageTimeOwn : styles.messageTimeOther,
                        ]}
                      >
                        {formatarHora(mensagem.criadoEm)}
                      </Text>
                      {mensagem.isOwn && (
                        <Ionicons
                          name={mensagem.lida ? 'checkmark-done' : 'checkmark'}
                          size={14}
                          color={mensagem.lida ? '#4CAF50' : '#999'}
                          style={styles.messageStatusIcon}
                        />
                      )}
                    </View>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* Input de mensagem */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Digite sua mensagem..."
            placeholderTextColor="#999"
            value={textoMensagem}
            onChangeText={setTextoMensagem}
            multiline
            maxLength={500}
            editable={!enviando}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!textoMensagem.trim() || enviando) && styles.sendButtonDisabled,
            ]}
            onPress={handleEnviarMensagem}
            disabled={!textoMensagem.trim() || enviando}
          >
            {enviando ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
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
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTexts: {
    flex: 1,
    flexShrink: 1,
    marginLeft: 16,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flexShrink: 1,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  headerIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  messageWrapper: {
    marginBottom: 12,
    flexDirection: 'row',
    paddingHorizontal: 4,
  },
  messageWrapperOwn: {
    justifyContent: 'flex-end',
  },
  messageWrapperOther: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 60,
  },
  messageBubbleOwn: {
    backgroundColor: '#D97904',
    borderBottomRightRadius: 4,
  },
  messageBubbleOther: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  messageTextOwn: {
    color: '#fff',
  },
  messageTextOther: {
    color: '#333',
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    justifyContent: 'flex-end',
    gap: 4,
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
  },
  messageTimeOwn: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  messageTimeOther: {
    color: '#999',
  },
  messageStatusIcon: {
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#333',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#D97904',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
});

