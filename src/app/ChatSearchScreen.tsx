/**
 * ChatSearchScreen - Busca nas Conversas
 * 
 * Permite buscar mensagens em todas as conversas do usuário.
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
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useMensagens } from '../hooks/useFirebase';

export default function ChatSearchScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarMensagensPorTexto, buscarConversas } = useMensagens();
  
  const [termoBusca, setTermoBusca] = useState('');
  const [resultados, setResultados] = useState<any[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [conversasMap, setConversasMap] = useState<Map<string, any>>(new Map());
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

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

    // Carrega conversas para mapear IDs
    if (user?.uid) {
      buscarConversas(user.uid).then((resultado) => {
        if (resultado.success && resultado.data) {
          const map = new Map();
          resultado.data.forEach((conv: any) => {
            map.set(conv.id, conv);
          });
          setConversasMap(map);
        }
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!termoBusca.trim() || !user?.uid) {
      setResultados([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setBuscando(true);
      const resultado = await buscarMensagensPorTexto(user.uid, termoBusca);
      if (resultado.success && resultado.data) {
        setResultados(resultado.data);
      }
      setBuscando(false);
    }, 500); // Debounce de 500ms

    return () => clearTimeout(timeoutId);
  }, [termoBusca, user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const abrirChat = (mensagem: any) => {
    const conversa = conversasMap.get(mensagem.conversaId);
    if (conversa) {
      const outroUsuarioId = conversa.usuarioId === user?.uid 
        ? conversa.profissionalId 
        : conversa.usuarioId;
      
      router.push({
        pathname: '/ChatScreen',
        params: {
          conversaId: mensagem.conversaId,
          outroUsuarioId,
          outroUsuarioNome: 'Usuário',
          outroUsuarioTipo: 'cliente',
        },
      });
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
            <Text style={styles.headerTitle}>Buscar Mensagens</Text>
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
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar nas conversas..."
            placeholderTextColor="#999"
            value={termoBusca}
            onChangeText={setTermoBusca}
            autoFocus
          />
          {termoBusca.length > 0 && (
            <TouchableOpacity onPress={() => setTermoBusca('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        {buscando ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#D97904" />
            <Text style={styles.loadingText}>Buscando...</Text>
          </View>
        ) : resultados.length === 0 && termoBusca.trim() ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhum resultado encontrado</Text>
          </View>
        ) : resultados.length > 0 ? (
          <FlatList
            data={resultados}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.resultCard}
                onPress={() => abrirChat(item)}
              >
                <Text style={styles.resultText} numberOfLines={2}>
                  {item.texto}
                </Text>
                <Text style={styles.resultDate}>
                  {item.criadoEm.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Digite para buscar nas conversas</Text>
          </View>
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
    paddingBottom: 20,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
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
    fontSize: 16,
    color: '#666',
  },
  listContent: {
    paddingBottom: 20,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  resultText: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
  },
  resultDate: {
    fontSize: 12,
    color: '#999',
  },
});

