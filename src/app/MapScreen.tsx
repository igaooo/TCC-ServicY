/**
 * MapScreen - Mapa com Profissionais Próximos
 * 
 * Exibe um mapa interativo mostrando profissionais próximos ao usuário.
 * Funcionalidades:
 * - Mostra localização atual do usuário
 * - Exibe marcadores de profissionais próximos
 * - Permite filtrar por categoria
 * - Mostra distância de cada profissional
 * - Permite abrir perfil do profissional
 */

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth, useProfissionais } from '../hooks/useFirebase';
import { useLocation, Coordenadas } from '../hooks/useLocation';

// Importação condicional do MapView (não funciona bem no web)
let MapView: any = null;
let Marker: any = null;
let PROVIDER_GOOGLE: any = null;

if (Platform.OS !== 'web') {
  try {
    const Maps = require('react-native-maps');
    MapView = Maps.default;
    Marker = Maps.Marker;
    PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
  } catch (e) {
    console.warn('react-native-maps não está disponível');
  }
}

const { width, height } = Dimensions.get('window');

export default function MapScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buscarProfissionaisPorDistancia } = useProfissionais();
  const {
    obterLocalizacao,
    localizacao,
    loading: locationLoading,
  } = useLocation();

  const [profissionais, setProfissionais] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [raioKm, setRaioKm] = useState(10);
  const [categoria, setCategoria] = useState<string | undefined>(undefined);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState<any | null>(null);

  const mapRef = useRef<MapView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Obtém localização ao montar
  useEffect(() => {
    const carregarLocalizacao = async () => {
      const coords = await obterLocalizacao();
      if (coords && mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }, 1000);
      }
    };

    carregarLocalizacao();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Busca profissionais quando localização ou filtros mudam
  useEffect(() => {
    if (!localizacao) {
      setCarregando(false);
      return;
    }

    const buscar = async () => {
      setCarregando(true);
      const resultado = await buscarProfissionaisPorDistancia(
        localizacao,
        raioKm,
        categoria
      );

      if (resultado.success && resultado.data) {
        setProfissionais(resultado.data);
      }

      setCarregando(false);
    };

    buscar();
  }, [localizacao, raioKm, categoria]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const abrirPerfilProfissional = (profissional: any) => {
    router.push({
      pathname: '/ContactRequestScreen',
      params: {
        profissionalId: profissional.id,
        profissionalNome: profissional.nome,
        profissionalEspecialidade: profissional.especialidade,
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
            <Text style={styles.headerTitle}>Profissionais Próximos</Text>
            <Text style={styles.headerSubtitle}>
              {profissionais.length} profissional{profissionais.length !== 1 ? 'is' : ''} encontrado{profissionais.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity
            onPress={async () => {
              const coords = await obterLocalizacao();
              if (coords && mapRef.current) {
                mapRef.current.animateToRegion({
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                  latitudeDelta: 0.1,
                  longitudeDelta: 0.1,
                }, 1000);
              }
            }}
          >
            <Ionicons name="locate" size={24} color="#fff" />
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>

      {/* Controles de filtro */}
      <Animated.View
        style={[
          styles.controlsContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.raioContainer}>
          <Text style={styles.raioLabel}>Raio: {raioKm} km</Text>
          <View style={styles.raioButtons}>
            {[5, 10, 20, 50].map((raio) => (
              <TouchableOpacity
                key={raio}
                style={[
                  styles.raioButton,
                  raioKm === raio && styles.raioButtonActive,
                ]}
                onPress={() => setRaioKm(raio)}
              >
                <Text
                  style={[
                    styles.raioButtonText,
                    raioKm === raio && styles.raioButtonTextActive,
                  ]}
                >
                  {raio}km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Animated.View>

      {/* Mapa */}
      {locationLoading || carregando ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97904" />
          <Text style={styles.loadingText}>
            {locationLoading ? 'Obtendo localização...' : 'Carregando profissionais...'}
          </Text>
        </View>
      ) : localizacao ? (
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: localizacao.latitude,
            longitude: localizacao.longitude,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {/* Marcador do usuário */}
          <Marker
            coordinate={localizacao}
            title="Você está aqui"
            pinColor="#D97904"
          >
            <View style={styles.userMarker}>
              <Ionicons name="person" size={20} color="#fff" />
            </View>
          </Marker>

          {/* Marcadores dos profissionais */}
          {profissionais.map((profissional) => (
            <Marker
              key={profissional.id}
              coordinate={{
                latitude: profissional.latitude,
                longitude: profissional.longitude,
              }}
              title={profissional.nome}
              description={`${profissional.especialidade} - ${profissional.distancia} km`}
              onPress={() => setProfissionalSelecionado(profissional)}
            >
              <View style={styles.profissionalMarker}>
                <Ionicons name="briefcase" size={16} color="#fff" />
              </View>
            </Marker>
          ))}
        </MapView>
      ) : (
        <View style={styles.errorContainer}>
          <Ionicons name="location-outline" size={64} color="#ccc" />
          <Text style={styles.errorText}>Localização não disponível</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={obterLocalizacao}
          >
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Lista de profissionais */}
      {profissionais.length > 0 && (
        <Animated.View
          style={[
            styles.listaContainer,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <View style={styles.listaHeader}>
            <Text style={styles.listaTitle}>Profissionais próximos</Text>
          </View>
          <View style={styles.listaContent}>
            {profissionais.slice(0, 5).map((profissional) => (
              <TouchableOpacity
                key={profissional.id}
                style={styles.profissionalCard}
                onPress={() => abrirPerfilProfissional(profissional)}
              >
                <View style={styles.profissionalInfo}>
                  <Text style={styles.profissionalNome} numberOfLines={1}>
                    {profissional.nome}
                  </Text>
                  <Text style={styles.profissionalEspecialidade} numberOfLines={1}>
                    {profissional.especialidade}
                  </Text>
                </View>
                <View style={styles.profissionalDistancia}>
                  <Ionicons name="location" size={16} color="#D97904" />
                  <Text style={styles.distanciaText}>
                    {profissional.distancia} km
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>
      )}

      {/* Modal de detalhes do profissional */}
      {profissionalSelecionado && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{profissionalSelecionado.nome}</Text>
              <TouchableOpacity onPress={() => setProfissionalSelecionado(null)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalEspecialidade}>
              {profissionalSelecionado.especialidade}
            </Text>
            <View style={styles.modalInfo}>
              <Ionicons name="location" size={16} color="#D97904" />
              <Text style={styles.modalDistancia}>
                {profissionalSelecionado.distancia} km de distância
              </Text>
            </View>
            {profissionalSelecionado.avaliacao > 0 && (
              <View style={styles.modalAvaliacao}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.modalAvaliacaoText}>
                  {profissionalSelecionado.avaliacao.toFixed(1)} (
                  {profissionalSelecionado.numeroAvaliacoes} avaliações)
                </Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                abrirPerfilProfissional(profissionalSelecionado);
                setProfissionalSelecionado(null);
              }}
            >
              <Text style={styles.modalButtonText}>Ver Perfil</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
    justifyContent: 'space-between',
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
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  controlsContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  raioContainer: {
    marginBottom: 8,
  },
  raioLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  raioButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  raioButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  raioButtonActive: {
    backgroundColor: '#D97904',
    borderColor: '#D97904',
  },
  raioButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  raioButtonTextActive: {
    color: '#fff',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 40,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#D97904',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  userMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D97904',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  profissionalMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#28a745',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  listaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  listaHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  listaTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  listaContent: {
    padding: 16,
  },
  profissionalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  profissionalInfo: {
    flex: 1,
    marginRight: 12,
  },
  profissionalNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  profissionalEspecialidade: {
    fontSize: 14,
    color: '#666',
  },
  profissionalDistancia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanciaText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D97904',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  modalEspecialidade: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  modalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  modalDistancia: {
    fontSize: 14,
    color: '#666',
  },
  modalAvaliacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  modalAvaliacaoText: {
    fontSize: 14,
    color: '#666',
  },
  modalButton: {
    backgroundColor: '#D97904',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  webMapOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  webMapText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  webMapHint: {
    fontSize: 12,
    color: '#666',
  },
});

