/**
 * ChatListScreen - Lista de Conversas
 * 
 * Esta tela exibe todas as conversas do usuário (cliente ou profissional).
 * Mostra conversas ordenadas por última mensagem e permite abrir cada chat.
 * 
 * Funcionalidades:
 * - Lista todas as conversas do usuário
 * - Atualização em tempo real
 * - Indicador de mensagens não lidas
 * - Navegação para tela de chat individual
 */

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useMensagens, useUsuarios, useProfissionais } from '../hooks/useFirebase';
import * as Haptics from 'expo-haptics';

// Interface para conversa formatada
interface ConversaFormatada {
  id: string;
  usuarioId: string;
  profissionalId: string;
  solicitacaoId?: string;
  ultimaMensagem: string;
  ultimaMensagemData: Date;
  outroUsuarioNome: string;
  outroUsuarioId: string;
  outroUsuarioTipo: 'cliente' | 'profissional';
  naoLidas: number;
}

export default function ChatListScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarConversasTempoReal, buscarMensagens } = useMensagens();
  const { buscarPerfilUsuario } = useUsuarios();
  const { verificarSeEhProfissional } = useProfissionais();
  
  // Estados
  const [conversas, setConversas] = useState<ConversaFormatada[]>([]);
  const [carregando, setCarregando] = useState(true);
  
  // Animações
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const cardAnimations = useRef<{ [key: string]: Animated.Value }>({}).current;
  
  // Refs
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const conversasFormatadasRef = useRef<Map<string, ConversaFormatada>>(new Map());

  // Carrega conversas em tempo real
  useEffect(() => {
    if (!user?.uid) {
      setCarregando(false);
      return;
    }

    setCarregando(true);

    // Listener em tempo real
    const unsubscribe = buscarConversasTempoReal(user.uid, async (conversasData) => {
      const conversasFormatadas: ConversaFormatada[] = [];

      for (const conversa of conversasData) {
        try {
          // Determina qual é o outro usuário
          const outroUsuarioId = conversa.usuarioId === user.uid 
            ? conversa.profissionalId 
            : conversa.usuarioId;
          
          const outroUsuarioTipo = conversa.usuarioId === user.uid 
            ? 'profissional' 
            : 'cliente';

          // Busca nome do outro usuário
          let outroUsuarioNome = 'Usuário';
          
          if (outroUsuarioTipo === 'profissional') {
            const resultadoProf = await verificarSeEhProfissional(outroUsuarioId);
            if (resultadoProf.success && resultadoProf.profissional) {
              outroUsuarioNome = resultadoProf.profissional.nome || 'Profissional';
            }
          } else {
            const resultadoUsuario = await buscarPerfilUsuario(outroUsuarioId);
            if (resultadoUsuario.success && resultadoUsuario.data?.nome) {
              outroUsuarioNome = resultadoUsuario.data.nome;
            }
          }

          // Conta mensagens não lidas
          let naoLidas = 0;
          buscarMensagens(conversa.id, (mensagens) => {
            naoLidas = mensagens.filter((m: any) => 
              !m.lida && m.remetenteId !== user.uid
            ).length;
          });

          // Aguarda um pouco para contar mensagens não lidas
          await new Promise(resolve => setTimeout(resolve, 100));

          conversasFormatadas.push({
            id: conversa.id,
            usuarioId: conversa.usuarioId,
            profissionalId: conversa.profissionalId,
            solicitacaoId: conversa.solicitacaoId,
            ultimaMensagem: conversa.ultimaMensagem || 'Nenhuma mensagem',
            ultimaMensagemData: conversa.ultimaMensagemData,
            outroUsuarioNome,
            outroUsuarioId: outroUsuarioId,
            outroUsuarioTipo,
            naoLidas: 0, // Será atualizado depois
          });
        } catch (error) {
          console.warn('Erro ao formatar conversa:', error);
        }
      }

      // Conta mensagens não lidas para cada conversa
      for (const conversaFormatada of conversasFormatadas) {
        buscarMensagens(conversaFormatada.id, (mensagens) => {
          const naoLidas = mensagens.filter((m: any) => 
            !m.lida && m.remetenteId !== user.uid
          ).length;
          
          conversaFormatada.naoLidas = naoLidas;
          
          // Atualiza lista
          setConversas([...conversasFormatadas]);
        });
      }

      setConversas(conversasFormatadas);
      setCarregando(false);
    });

    unsubscribeRef.current = unsubscribe;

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

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps


  // Formata data da última mensagem
  const formatarData = (data: Date) => {
    const agora = new Date();
    const diferenca = agora.getTime() - data.getTime();
    const minutos = Math.floor(diferenca / (1000 * 60));
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);

    if (dias > 7) {
      return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    } else if (dias > 0) {
      return `${dias} dia${dias > 1 ? 's' : ''} atrás`;
    } else if (horas > 0) {
      return `${horas}h atrás`;
    } else if (minutos > 0) {
      return `${minutos}min atrás`;
    } else {
      return 'Agora';
    }
  };

  // Abre chat individual
  const abrirChat = (conversa: ConversaFormatada) => {
    router.push({
      pathname: '/ChatScreen',
      params: {
        conversaId: conversa.id,
        outroUsuarioId: conversa.outroUsuarioId,
        outroUsuarioNome: conversa.outroUsuarioNome,
        outroUsuarioTipo: conversa.outroUsuarioTipo,
      },
    });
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
            <Text style={styles.headerTitle}>Conversas</Text>
            <Text style={styles.headerSubtitle}>
              Suas mensagens
            </Text>
          </View>
          <View style={styles.headerIconsContainer}>
            <TouchableOpacity 
              style={styles.searchIconButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/ChatSearchScreen');
              }}
            >
              <Ionicons name="search" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerIconWrapper}>
              <Ionicons name="chatbubbles" size={32} color="#fff" />
            </View>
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
            <Text style={styles.loadingText}>Carregando conversas...</Text>
          </View>
        ) : conversas.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhuma conversa ainda</Text>
            <Text style={styles.emptySubtext}>
              Suas conversas aparecerão aqui quando você começar a trocar mensagens
            </Text>
          </View>
        ) : (
          <FlatList
            data={conversas}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => {
              if (!cardAnimations[item.id]) {
                cardAnimations[item.id] = new Animated.Value(0);
                Animated.timing(cardAnimations[item.id], {
                  toValue: 1,
                  duration: 400,
                  delay: index * 80,
                  useNativeDriver: true,
                }).start();
              }
              
              return (
                <Animated.View
                  style={{
                    opacity: cardAnimations[item.id],
                    transform: [
                      {
                        translateY: cardAnimations[item.id].interpolate({
                          inputRange: [0, 1],
                          outputRange: [30, 0],
                        }),
                      },
                      {
                        scale: cardAnimations[item.id].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.95, 1],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    style={styles.conversaCard}
                    onPress={() => abrirChat(item)}
                    activeOpacity={0.7}
                  >
                <View style={styles.conversaAvatar}>
                  <Ionicons 
                    name={item.outroUsuarioTipo === 'profissional' ? 'briefcase' : 'person'} 
                    size={24} 
                    color="#D97904" 
                  />
                </View>
                <View style={styles.conversaContent}>
                  <View style={styles.conversaHeader}>
                    <Text style={styles.conversaNome} numberOfLines={1}>
                      {item.outroUsuarioNome}
                    </Text>
                    <Text style={styles.conversaData}>
                      {formatarData(item.ultimaMensagemData)}
                    </Text>
                  </View>
                  <View style={styles.conversaFooter}>
                    <Text style={styles.conversaMensagem} numberOfLines={1}>
                      {item.ultimaMensagem}
                    </Text>
                    {item.naoLidas > 0 && (
                      <View style={styles.badgeNaoLidas}>
                        <Text style={styles.badgeNaoLidasText}>
                          {item.naoLidas > 99 ? '99+' : item.naoLidas}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
                </Animated.View>
              );
            }}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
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
    justifyContent: 'space-between',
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
  headerIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchIconButton: {
    padding: 8,
  },
  headerIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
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
  listContent: {
    paddingBottom: 20,
  },
  conversaCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#D97904',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(217, 121, 4, 0.1)',
  },
  conversaAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#D97904',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#D97904',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  conversaContent: {
    flex: 1,
    justifyContent: 'center',
  },
  conversaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  conversaNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  conversaData: {
    fontSize: 12,
    color: '#999',
    marginLeft: 8,
  },
  conversaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  conversaMensagem: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  badgeNaoLidas: {
    backgroundColor: '#dc3545',
    borderRadius: 14,
    minWidth: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginLeft: 8,
    shadowColor: '#dc3545',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeNaoLidasText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
});

