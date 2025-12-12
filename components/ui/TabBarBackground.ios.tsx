/**
 * Fundo da Barra de Abas para iOS - Efeito Blur Nativo
 * 
 * Este componente cria um fundo com efeito blur (desfoque) nativo para a
 * barra de abas no iOS, proporcionando uma aparência moderna e integrada
 * com o design system do iOS.
 * 
 * O efeito blur permite que o conteúdo atrás da barra de abas seja visível
 * de forma desfocada, criando profundidade visual e uma experiência mais
 * imersiva.
 * 
 * Este arquivo é usado automaticamente no iOS devido à extensão .ios.tsx.
 * Para outras plataformas, usa TabBarBackground.tsx (sem blur).
 * 
 * @see https://docs.expo.dev/versions/latest/sdk/blur/
 */

import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { StyleSheet } from 'react-native';

/**
 * Componente de Fundo com Blur para Barra de Abas
 * 
 * Usa BlurView do expo-blur para criar um efeito de desfoque nativo do iOS.
 * O material "systemChromeMaterial" se adapta automaticamente ao tema do sistema
 * (claro/escuro) e corresponde à aparência nativa da barra de abas do iOS.
 * 
 * @returns Componente BlurView que preenche toda a área da barra de abas
 */
export default function BlurTabBarBackground() {
  return (
    <BlurView
      // Material do sistema que se adapta automaticamente ao tema (claro/escuro)
      // e corresponde à aparência nativa da barra de abas do iOS
      tint="systemChromeMaterial"
      
      // Intensidade do blur (0-100)
      // 100 = máximo blur, cria efeito mais pronunciado
      intensity={100}
      
      // Estilo que preenche toda a área disponível (absoluteFill = position: absolute,
      // top: 0, left: 0, right: 0, bottom: 0)
      style={StyleSheet.absoluteFill}
    />
  );
}

/**
 * Hook para obter a altura da barra de abas
 * 
 * Retorna a altura atual da barra de abas inferior, útil para:
 * - Ajustar padding/margin de conteúdo que fica acima da barra
 * - Calcular áreas seguras para elementos fixos
 * - Evitar que conteúdo fique escondido atrás da barra
 * 
 * @returns Altura da barra de abas em pixels
 * 
 * @example
 * const tabBarHeight = useBottomTabOverflow();
 * <View style={{ paddingBottom: tabBarHeight }}>
 *   {/* Conteúdo que não deve ficar escondido atrás da barra *\/}
 * </View>
 */
export function useBottomTabOverflow() {
  return useBottomTabBarHeight();
}
