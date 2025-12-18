/**
 * Hook useNotificacoes - Gerenciamento de Notificações
 * 
 * Este hook gerencia notificações para novas mensagens no chat.
 * Suporta notificações locais e push (quando configurado).
 * 
 * Funcionalidades:
 * - Notificações locais (Alert)
 * - Notificações push com expo-notifications (quando configurado)
 * - Listener em tempo real para novas mensagens
 * 
 * @returns Objeto com:
 * - iniciarListener: Inicia listener para novas mensagens
 * - pararListener: Para o listener
 * - mostrarNotificacao: Mostra notificação manualmente
 * - solicitarPermissoes: Solicita permissões de notificação
 * - registrarToken: Registra token de push notification
 */

import { useEffect, useRef } from 'react';
import { Alert, Platform } from 'react-native';
import { useAuth, useMensagens } from './useFirebase';

// Importação condicional de expo-notifications
let Notifications: any = null;
try {
  Notifications = require('expo-notifications');
} catch (e) {
  console.log('expo-notifications não está instalado');
}

interface NotificacaoMensagem {
  conversaId: string;
  remetenteId: string;
  texto: string;
  remetenteNome: string;
}

export const useNotificacoes = () => {
  const { user } = useAuth();
  const { buscarConversasTempoReal, buscarMensagens } = useMensagens();
  const listenersRef = useRef<Map<string, () => void>>(new Map());
  const ultimasMensagensRef = useRef<Map<string, string>>(new Map());
  const ativoRef = useRef(false);

  /**
   * Solicita permissões para notificações
   */
  const solicitarPermissoes = async () => {
    if (!Notifications) {
      return false;
    }

    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Erro ao solicitar permissões:', error);
      return false;
    }
  };

  /**
   * Registra token de push notification
   */
  const registrarToken = async () => {
    if (!Notifications || !user?.uid) {
      return null;
    }

    try {
      // Tenta obter o token, mas não falha se não conseguir (especialmente no web)
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: undefined, // Será inferido do app.json se disponível
      });
      // TODO: Salvar token no Firestore no perfil do usuário
      // await atualizarPerfilUsuario(user.uid, { pushToken: token.data });
      return token.data;
    } catch (error: any) {
      // Ignora erros de token no web ou quando projectId não está configurado
      if (error.message?.includes('projectId') || error.message?.includes('experienceId')) {
        console.log('Notificações push não disponíveis (projectId não configurado ou ambiente web)');
        return null;
      }
      console.error('Erro ao registrar token:', error);
      return null;
    }
  };

  /**
   * Mostra uma notificação local ou push
   */
  const mostrarNotificacao = async (titulo: string, mensagem: string, dados?: any) => {
    if (Notifications) {
      try {
        // Tenta usar notificação push
        await Notifications.scheduleNotificationAsync({
          content: {
            title: titulo,
            body: mensagem,
            data: dados || {},
            sound: true,
          },
          trigger: null, // Envia imediatamente
        });
        return;
      } catch (error) {
        console.warn('Erro ao enviar notificação push, usando Alert:', error);
      }
    }

    // Fallback para Alert
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      Alert.alert(titulo, mensagem);
    }
  };

  /**
   * Inicia listener para novas mensagens em todas as conversas
   * @returns Função de cleanup ou undefined
   */
  const iniciarListener = (): (() => void) | undefined => {
    if (!user?.uid || ativoRef.current) {
      return undefined;
    }

    ativoRef.current = true;

    // Listener para conversas
    const unsubscribeConversas = buscarConversasTempoReal(user.uid, (conversas) => {
      // Para cada conversa, cria listener de mensagens
      conversas.forEach((conversa: any) => {
        const conversaId = conversa.id;

        // Se já existe listener para esta conversa, ignora
        if (listenersRef.current.has(conversaId)) {
          return;
        }

        // Cria listener para mensagens desta conversa
        const unsubscribeMensagens = buscarMensagens(conversaId, (mensagens) => {
          if (!ativoRef.current) {
            return;
          }

          // Encontra a última mensagem não lida que não foi enviada pelo próprio usuário
          const mensagensNaoLidas = mensagens.filter(
            (m: any) => !m.lida && m.remetenteId !== user.uid
          );

          if (mensagensNaoLidas.length > 0) {
            const ultimaMensagem = mensagensNaoLidas[mensagensNaoLidas.length - 1];
            const ultimaMensagemId = ultimaMensagem.id;

            // Verifica se já notificou esta mensagem
            if (ultimasMensagensRef.current.get(conversaId) !== ultimaMensagemId) {
              ultimasMensagensRef.current.set(conversaId, ultimaMensagemId);

              // Mostra notificação
              mostrarNotificacao(
                'Nova mensagem',
                ultimaMensagem.texto.length > 50
                  ? `${ultimaMensagem.texto.substring(0, 50)}...`
                  : ultimaMensagem.texto,
                { conversaId, mensagemId: ultimaMensagemId }
              ).catch(console.error);
            }
          }
        });

        listenersRef.current.set(conversaId, unsubscribeMensagens);
      });

      // Remove listeners de conversas que não existem mais
      const conversasIds = new Set(conversas.map((c: any) => c.id));
      listenersRef.current.forEach((unsubscribe, conversaId) => {
        if (!conversasIds.has(conversaId)) {
          unsubscribe();
          listenersRef.current.delete(conversaId);
          ultimasMensagensRef.current.delete(conversaId);
        }
      });
    });

    return () => {
      unsubscribeConversas();
      listenersRef.current.forEach((unsubscribe) => unsubscribe());
      listenersRef.current.clear();
      ultimasMensagensRef.current.clear();
      ativoRef.current = false;
    };
  };

  /**
   * Para o listener de notificações
   */
  const pararListener = () => {
    ativoRef.current = false;
    listenersRef.current.forEach((unsubscribe) => unsubscribe());
    listenersRef.current.clear();
    ultimasMensagensRef.current.clear();
  };

  // Solicita permissões e registra token ao montar
  useEffect(() => {
    if (user?.uid && Notifications) {
      solicitarPermissoes().then((granted) => {
        if (granted) {
          registrarToken();
        }
      });
    }
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    iniciarListener,
    pararListener,
    mostrarNotificacao,
    solicitarPermissoes,
    registrarToken,
  };
};

