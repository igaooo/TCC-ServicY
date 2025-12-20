/**
 * Componente ParallaxScrollView - Scroll com Efeito Parallax
 * 
 * Componente de scroll que cria um efeito parallax visual onde o header
 * e o conteúdo se movem em velocidades diferentes durante o scroll,
 * criando uma sensação de profundidade e movimento.
 * 
 * Características:
 * - Header fixo com imagem/ícone que permanece visível durante scroll
 * - Conteúdo que scrolla normalmente
 * - Suporte a temas claro/escuro
 * - Ajuste automático para barra de abas inferior
 * 
 * Nota: O efeito parallax real (onde o header se move mais devagar) requer
 * implementação adicional com Animated API ou react-native-reanimated.
 * Este componente fornece a estrutura base.
 * 
 * @see https://reactnative.dev/docs/scrollview
 */

import type { PropsWithChildren, ReactElement } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { useBottomTabOverflow } from '@/components/ui/TabBarBackground';
import { useColorScheme } from '@/hooks/useColorScheme';

/**
 * Altura fixa do header em pixels
 * Define o tamanho da área do header que contém a imagem
 */
const HEADER_HEIGHT = 250;

/**
 * Props do componente ParallaxScrollView
 */
type Props = PropsWithChildren<{
  /** Elemento React para exibir no header (imagem, ícone, etc.) */
  headerImage: ReactElement;
  /** Cores de fundo do header para tema claro e escuro */
  headerBackgroundColor: { dark: string; light: string };
}>;

/**
 * Componente de Scroll com Header Parallax
 * 
 * Cria uma tela de scroll com:
 * - Header fixo com imagem e cor de fundo adaptável ao tema
 * - Área de conteúdo que scrolla normalmente
 * - Ajuste automático para evitar que conteúdo fique escondido atrás da barra de abas
 * 
 * @param children - Conteúdo a ser exibido na área scrollável
 * @param headerImage - Componente React para o header (geralmente Image ou IconSymbol)
 * @param headerBackgroundColor - Cores de fundo do header por tema
 * 
 * @example
 * <ParallaxScrollView
 *   headerImage={<IconSymbol name="logo" size={200} />}
 *   headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
 * >
 *   <ThemedText>Conteúdo que scrolla</ThemedText>
 * </ParallaxScrollView>
 */
export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
}: Props) {
  // Detecta tema atual (claro/escuro) para escolher cor do header
  const colorScheme = useColorScheme() ?? 'light';
  
  // Obtém altura da barra de abas para ajustar padding/insets
  const bottom = useBottomTabOverflow();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        // Throttle de eventos de scroll: 16ms = ~60fps (suave)
        // Controla com que frequência eventos de scroll são disparados
        scrollEventThrottle={16}
        
        // Ajusta posição do indicador de scroll para não ficar atrás da barra de abas
        scrollIndicatorInsets={{ bottom }}
        
        // Adiciona padding inferior para que conteúdo não fique escondido atrás da barra
        contentContainerStyle={{ paddingBottom: bottom }}>
        
        {/* Header fixo com imagem e cor de fundo */}
        <View
          style={[
            styles.header,
            { backgroundColor: headerBackgroundColor[colorScheme] },
          ]}>
          {headerImage}
        </View>
        
        {/* Área de conteúdo que scrolla */}
        <ThemedView style={styles.content}>{children}</ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

/**
 * Estilos do componente
 */
const styles = StyleSheet.create({
  // Container principal - preenche toda a tela
  container: {
    flex: 1,
  },
  
  // Header fixo - altura definida pela constante HEADER_HEIGHT
  header: {
    height: HEADER_HEIGHT,
    overflow: 'hidden', // Esconde qualquer conteúdo que ultrapasse os limites
  },
  
  // Área de conteúdo scrollável
  content: {
    flex: 1,
    padding: 32,      // Padding interno generoso
    gap: 16,          // Espaçamento entre elementos filhos
    overflow: 'hidden', // Previne overflow visual
  },
});
