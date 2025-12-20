import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useDenuncias } from '../hooks/useFirebase';

const MOTIVOS_LABELS: { [key: string]: string } = {
  comportamento_inadequado: 'Comportamento Inadequado',
  fraude: 'Fraude ou Estelionato',
  servico_nao_prestado: 'Serviço Não Prestado',
  preco_abusivo: 'Preço Abusivo',
  assédio: 'Assédio',
  nao_pagamento: 'Não Pagamento',
  cancelamento_abrupto: 'Cancelamento Abrupto',
  outro: 'Outro',
};

export default function AdminModerationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarDenunciasComDetalhes, atualizarStatusDenuncia, loading } = useDenuncias();

  const [denuncias, setDenuncias] = useState<any[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<'pendente' | 'em_analise' | 'resolvida' | 'rejeitada' | 'todos'>('pendente');
  const [denunciaSelecionada, setDenunciaSelecionada] = useState<any | null>(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [processando, setProcessando] = useState(false);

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
  }, []);

  useEffect(() => {
    carregarDenuncias();
  }, [filtroStatus]);

  const carregarDenuncias = async () => {
    try {
      const resultado = await buscarDenunciasComDetalhes({
        status: filtroStatus === 'todos' ? undefined : filtroStatus,
      });

      if (resultado.success && resultado.data) {
        setDenuncias(resultado.data);
      }
    } catch (error) {
      console.error('Erro ao carregar denúncias:', error);
    }
  };

  const abrirModalDenuncia = (denuncia: any) => {
    setDenunciaSelecionada(denuncia);
    setMostrarModal(true);
  };

  const fecharModal = () => {
    setMostrarModal(false);
    setDenunciaSelecionada(null);
  };

  const atualizarDenuncia = async (status: 'resolvida' | 'rejeitada', acoesTomadas?: string[]) => {
    if (!denunciaSelecionada || !user?.uid) return;

    setProcessando(true);
    try {
      const resultado = await atualizarStatusDenuncia(
        denunciaSelecionada.id,
        status,
        user.uid,
        acoesTomadas
      );

      if (resultado.success) {
        Alert.alert('Sucesso', `Denúncia marcada como ${status === 'resolvida' ? 'resolvida' : 'rejeitada'}`);
        fecharModal();
        carregarDenuncias();
      } else {
        Alert.alert('Erro', resultado.error || 'Erro ao atualizar denúncia');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao atualizar denúncia');
    } finally {
      setProcessando(false);
    }
  };

  const formatarData = (data: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(data);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#D97904', '#ff8c42']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Moderação de Denúncias</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <View style={styles.filtrosContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {['todos', 'pendente', 'em_analise', 'resolvida', 'rejeitada'].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filtroButton,
                filtroStatus === status && styles.filtroButtonActive,
              ]}
              onPress={() => setFiltroStatus(status as any)}
            >
              <Text
                style={[
                  styles.filtroButtonText,
                  filtroStatus === status && styles.filtroButtonTextActive,
                ]}
              >
                {status === 'todos' ? 'Todas' : status.charAt(0).toUpperCase() + status.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#D97904" />
            <Text style={styles.loadingText}>Carregando denúncias...</Text>
          </View>
        ) : denuncias.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Nenhuma denúncia encontrada</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.listContainer}>
            {denuncias.map((denuncia) => (
              <TouchableOpacity
                key={denuncia.id}
                style={styles.denunciaCard}
                onPress={() => abrirModalDenuncia(denuncia)}
              >
                <View style={styles.denunciaHeader}>
                  <View style={styles.denunciaHeaderLeft}>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            denuncia.status === 'pendente'
                              ? '#ffc107'
                              : denuncia.status === 'em_analise'
                              ? '#17a2b8'
                              : denuncia.status === 'resolvida'
                              ? '#28a745'
                              : '#dc3545',
                        },
                      ]}
                    >
                      <Text style={styles.statusBadgeText}>
                        {denuncia.status.charAt(0).toUpperCase() + denuncia.status.slice(1)}
                      </Text>
                    </View>
                    <Text style={styles.denunciaTipo}>
                      {denuncia.tipoDenunciado === 'profissional' ? 'Profissional' : 'Cliente'}
                    </Text>
                  </View>
                  <Text style={styles.denunciaData}>{formatarData(denuncia.criadoEm)}</Text>
                </View>

                <View style={styles.denunciaBody}>
                  <Text style={styles.denunciaMotivo}>
                    {MOTIVOS_LABELS[denuncia.motivo] || denuncia.motivo}
                  </Text>
                  <Text style={styles.denunciaDescricao} numberOfLines={2}>
                    {denuncia.descricao}
                  </Text>
                </View>

                <View style={styles.denunciaFooter}>
                  <Text style={styles.denunciaInfo}>
                    Denunciante: {denuncia.denunciante?.nome || 'N/A'}
                  </Text>
                  <Text style={styles.denunciaInfo}>
                    Denunciado: {denuncia.denunciado?.nome || 'N/A'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Animated.View>

      {/* Modal de Detalhes da Denúncia */}
      <Modal
        visible={mostrarModal}
        transparent={true}
        animationType="fade"
        onRequestClose={fecharModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {denunciaSelecionada && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Detalhes da Denúncia</Text>
                  <TouchableOpacity onPress={fecharModal}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalBody}>
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Status</Text>
                    <Text style={styles.modalValue}>
                      {denunciaSelecionada.status.charAt(0).toUpperCase() +
                        denunciaSelecionada.status.slice(1)}
                    </Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Motivo</Text>
                    <Text style={styles.modalValue}>
                      {MOTIVOS_LABELS[denunciaSelecionada.motivo] || denunciaSelecionada.motivo}
                    </Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Descrição</Text>
                    <Text style={styles.modalValue}>{denunciaSelecionada.descricao}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Denunciante</Text>
                    <Text style={styles.modalValue}>
                      {denunciaSelecionada.denunciante?.nome || 'N/A'}
                    </Text>
                    <Text style={styles.modalSubValue}>
                      {denunciaSelecionada.denunciante?.email || ''}
                    </Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Denunciado</Text>
                    <Text style={styles.modalValue}>
                      {denunciaSelecionada.denunciado?.nome || 'N/A'}
                    </Text>
                    <Text style={styles.modalSubValue}>
                      {denunciaSelecionada.denunciado?.email || ''}
                    </Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Data da Denúncia</Text>
                    <Text style={styles.modalValue}>
                      {formatarData(denunciaSelecionada.criadoEm)}
                    </Text>
                  </View>
                </ScrollView>

                {denunciaSelecionada.status === 'pendente' ||
                denunciaSelecionada.status === 'em_analise' ? (
                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.modalButtonRejeitar]}
                      onPress={() => atualizarDenuncia('rejeitada')}
                      disabled={processando}
                    >
                      <Text style={styles.modalButtonText}>Rejeitar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.modalButtonResolver]}
                      onPress={() => atualizarDenuncia('resolvida', ['denuncia_analisada'])}
                      disabled={processando}
                    >
                      {processando ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.modalButtonText}>Resolver</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : null}
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
    fontSize: 20,
    fontWeight: 'bold',
  },
  filtrosContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  filtros: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  filtroButtonActive: {
    backgroundColor: '#D97904',
    borderColor: '#D97904',
  },
  filtroButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filtroButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999',
  },
  listContainer: {
    padding: 20,
    gap: 16,
  },
  denunciaCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  denunciaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  denunciaHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  denunciaTipo: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  denunciaData: {
    fontSize: 12,
    color: '#999',
  },
  denunciaBody: {
    marginBottom: 12,
  },
  denunciaMotivo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  denunciaDescricao: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  denunciaFooter: {
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    paddingTop: 12,
    gap: 4,
  },
  denunciaInfo: {
    fontSize: 12,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '100%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
    maxHeight: 400,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  modalValue: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  modalSubValue: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonRejeitar: {
    backgroundColor: '#dc3545',
  },
  modalButtonResolver: {
    backgroundColor: '#28a745',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

