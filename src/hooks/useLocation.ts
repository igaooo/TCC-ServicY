/**
 * Hook useLocation - Gerenciamento de Geolocalização
 * 
 * Gerencia localização do usuário e funcionalidades relacionadas:
 * - Obter localização atual
 * - Geocodificação (endereço -> coordenadas)
 * - Geocodificação reversa (coordenadas -> endereço)
 * - Calcular distância entre dois pontos
 * 
 * @returns Objeto com:
 * - localizacao: Localização atual do usuário
 * - obterLocalizacao: Obtém localização atual
 * - geocodificar: Converte endereço em coordenadas
 * - geocodificarReverso: Converte coordenadas em endereço
 * - calcularDistancia: Calcula distância entre dois pontos
 * - loading: Se está carregando
 * - error: Mensagem de erro
 */

import { useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert, Platform } from 'react-native';

export interface Coordenadas {
  latitude: number;
  longitude: number;
}

export interface EnderecoCompleto {
  endereco: string;
  cidade: string;
  estado: string;
  cep?: string;
  coordenadas?: Coordenadas;
}

export const useLocation = () => {
  const [localizacao, setLocalizacao] = useState<Coordenadas | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Solicita permissões de localização
   */
  const solicitarPermissoes = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permissão Negada',
          'É necessário permitir o acesso à localização para usar esta funcionalidade.'
        );
        return false;
      }
      return true;
    } catch (err: any) {
      console.error('Erro ao solicitar permissões:', err);
      setError(err.message);
      return false;
    }
  };

  /**
   * Obtém localização atual do usuário
   */
  const obterLocalizacao = useCallback(async (): Promise<Coordenadas | null> => {
    setLoading(true);
    setError(null);

    try {
      // Solicita permissões
      const temPermissao = await solicitarPermissoes();
      if (!temPermissao) {
        setLoading(false);
        return null;
      }

      // Obtém localização
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coordenadas: Coordenadas = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setLocalizacao(coordenadas);
      setLoading(false);
      return coordenadas;
    } catch (err: any) {
      console.error('Erro ao obter localização:', err);
      setError(err.message || 'Erro ao obter localização');
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Geocodificação: Converte endereço em coordenadas
   */
  const geocodificar = useCallback(async (
    endereco: string,
    cidade?: string,
    estado?: string
  ): Promise<Coordenadas | null> => {
    setLoading(true);
    setError(null);

    try {
      const enderecoCompleto = cidade && estado
        ? `${endereco}, ${cidade}, ${estado}`
        : endereco;

      const resultados = await Location.geocodeAsync(enderecoCompleto);

      if (resultados.length === 0) {
        setError('Endereço não encontrado');
        setLoading(false);
        return null;
      }

      const coordenadas: Coordenadas = {
        latitude: resultados[0].latitude,
        longitude: resultados[0].longitude,
      };

      setLoading(false);
      return coordenadas;
    } catch (err: any) {
      console.error('Erro na geocodificação:', err);
      setError(err.message || 'Erro ao geocodificar endereço');
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Geocodificação reversa: Converte coordenadas em endereço
   */
  const geocodificarReverso = useCallback(async (
    coordenadas: Coordenadas
  ): Promise<EnderecoCompleto | null> => {
    setLoading(true);
    setError(null);

    try {
      const resultados = await Location.reverseGeocodeAsync(coordenadas);

      if (resultados.length === 0) {
        setError('Endereço não encontrado para estas coordenadas');
        setLoading(false);
        return null;
      }

      const resultado = resultados[0];
      const enderecoCompleto: EnderecoCompleto = {
        endereco: `${resultado.street || ''} ${resultado.streetNumber || ''}`.trim(),
        cidade: resultado.city || '',
        estado: resultado.region || '',
        cep: resultado.postalCode,
        coordenadas,
      };

      setLoading(false);
      return enderecoCompleto;
    } catch (err: any) {
      console.error('Erro na geocodificação reversa:', err);
      setError(err.message || 'Erro ao obter endereço');
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Calcula distância em km entre dois pontos usando fórmula de Haversine
   */
  const calcularDistancia = useCallback((
    ponto1: Coordenadas,
    ponto2: Coordenadas
  ): number => {
    const R = 6371; // Raio da Terra em km
    const dLat = (ponto2.latitude - ponto1.latitude) * Math.PI / 180;
    const dLon = (ponto2.longitude - ponto1.longitude) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(ponto1.latitude * Math.PI / 180) *
      Math.cos(ponto2.latitude * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distância em km
  }, []);

  /**
   * Obtém endereço completo a partir de coordenadas e endereço parcial
   */
  const obterEnderecoCompleto = useCallback(async (
    endereco?: string,
    cidade?: string,
    estado?: string,
    coordenadas?: Coordenadas
  ): Promise<EnderecoCompleto | null> => {
    setLoading(true);
    setError(null);

    try {
      let coords = coordenadas;

      // Se não tem coordenadas, tenta geocodificar
      if (!coords && endereco) {
        coords = await geocodificar(endereco, cidade, estado);
        if (!coords) {
          setLoading(false);
          return null;
        }
      }

      // Se tem coordenadas, faz geocodificação reversa para obter endereço completo
      if (coords) {
        const enderecoCompleto = await geocodificarReverso(coords);
        if (enderecoCompleto) {
          // Mescla com dados fornecidos
          return {
            ...enderecoCompleto,
            endereco: endereco || enderecoCompleto.endereco,
            cidade: cidade || enderecoCompleto.cidade,
            estado: estado || enderecoCompleto.estado,
          };
        }
      }

      // Fallback: retorna dados fornecidos sem coordenadas
      if (endereco || cidade || estado) {
        return {
          endereco: endereco || '',
          cidade: cidade || '',
          estado: estado || '',
        };
      }

      setLoading(false);
      return null;
    } catch (err: any) {
      console.error('Erro ao obter endereço completo:', err);
      setError(err.message || 'Erro ao obter endereço');
      setLoading(false);
      return null;
    }
  }, [geocodificar, geocodificarReverso]);

  return {
    localizacao,
    obterLocalizacao,
    geocodificar,
    geocodificarReverso,
    calcularDistancia,
    obterEnderecoCompleto,
    solicitarPermissoes,
    loading,
    error,
  };
};

