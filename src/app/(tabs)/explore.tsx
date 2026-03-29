/**
 * Tela Explore - Exploração de Serviços
 * 
 * Esta tela é uma tela de exemplo/demonstração que mostra:
 * - Como usar componentes temáticos (ThemedText, ThemedView)
 * - Como usar componentes reutilizáveis (Collapsible, ParallaxScrollView)
 * - Exemplos de recursos do Expo (imagens, fontes, temas, animações)
 * 
 * NOTA: Esta é uma tela de template do Expo. Em produção, você provavelmente
 * substituiria este conteúdo por uma tela real de exploração de serviços,
 * como busca de profissionais, categorias, etc.
 * 
 * @todo Substituir conteúdo de exemplo por funcionalidade real de exploração
 */

import { Image } from 'expo-image';
import { Platform, StyleSheet } from 'react-native';

import { Collapsible } from '@/components/Collapsible';
import { ExternalLink } from '@/components/ExternalLink';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';

/**
 * Componente da Tela Explore
 * 
 * Exibe uma tela de scroll com efeito parallax contendo seções colapsáveis
 * que demonstram diferentes recursos e funcionalidades do Expo/React Native.
 */
export default function TabTwoScreen() {
  return (
    <ParallaxScrollView
      // Cores de fundo do header que se adaptam ao tema
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      
      // Imagem/ícone do header com efeito parallax
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }>
      
      {/* Título da tela */}
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Explore</ThemedText>
      </ThemedView>
      
      {/* Texto introdutório */}
      <ThemedText>This app includes example code to help you get started.</ThemedText>
      
      {/* Seção Colapsável: Roteamento baseado em arquivos */}
      <Collapsible title="File-based routing">
        <ThemedText>
          This app has two screens:{' '}
          <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText> and{' '}
          <ThemedText type="defaultSemiBold">app/(tabs)/explore.tsx</ThemedText>
        </ThemedText>
        <ThemedText>
          The layout file in <ThemedText type="defaultSemiBold">app/(tabs)/_layout.tsx</ThemedText>{' '}
          sets up the tab navigator.
        </ThemedText>
        <ExternalLink href="https://docs.expo.dev/router/introduction">
          <ThemedText type="link">Learn more</ThemedText>
        </ExternalLink>
      </Collapsible>
      
      {/* Seção Colapsável: Suporte multiplataforma */}
      <Collapsible title="Android, iOS, and web support">
        <ThemedText>
          You can open this project on Android, iOS, and the web. To open the web version, press{' '}
          <ThemedText type="defaultSemiBold">w</ThemedText> in the terminal running this project.
        </ThemedText>
      </Collapsible>
      
      {/* Seção Colapsável: Imagens e densidades de tela */}
      <Collapsible title="Images">
        <ThemedText>
          For static images, you can use the <ThemedText type="defaultSemiBold">@2x</ThemedText> and{' '}
          <ThemedText type="defaultSemiBold">@3x</ThemedText> suffixes to provide files for
          different screen densities
        </ThemedText>
        {/* Exemplo de imagem usando expo-image (otimizado) */}
        <Image source={require('@/assets/images/react-logo.png')} style={{ alignSelf: 'center' }} />
        <ExternalLink href="https://reactnative.dev/docs/images">
          <ThemedText type="link">Learn more</ThemedText>
        </ExternalLink>
      </Collapsible>
      
      {/* Seção Colapsável: Fontes customizadas */}
      <Collapsible title="Custom fonts">
        <ThemedText>
          Open <ThemedText type="defaultSemiBold">app/_layout.tsx</ThemedText> to see how to load{' '}
          {/* Exemplo de fonte customizada (SpaceMono) */}
          <ThemedText style={{ fontFamily: 'SpaceMono' }}>
            custom fonts such as this one.
          </ThemedText>
        </ThemedText>
        <ExternalLink href="https://docs.expo.dev/versions/latest/sdk/font">
          <ThemedText type="link">Learn more</ThemedText>
        </ExternalLink>
      </Collapsible>
      
      {/* Seção Colapsável: Suporte a temas claro/escuro */}
      <Collapsible title="Light and dark mode components">
        <ThemedText>
          This template has light and dark mode support. The{' '}
          <ThemedText type="defaultSemiBold">useColorScheme()</ThemedText> hook lets you inspect
          what the user&apos;s current color scheme is, and so you can adjust UI colors accordingly.
        </ThemedText>
        <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
          <ThemedText type="link">Learn more</ThemedText>
        </ExternalLink>
      </Collapsible>
      
      {/* Seção Colapsável: Animações */}
      <Collapsible title="Animations">
        <ThemedText>
          This template includes an example of an animated component. The{' '}
          <ThemedText type="defaultSemiBold">components/HelloWave.tsx</ThemedText> component uses
          the powerful <ThemedText type="defaultSemiBold">react-native-reanimated</ThemedText>{' '}
          library to create a waving hand animation.
        </ThemedText>
        {/* Conteúdo específico para iOS sobre efeito parallax */}
        {Platform.select({
          ios: (
            <ThemedText>
              The <ThemedText type="defaultSemiBold">components/ParallaxScrollView.tsx</ThemedText>{' '}
              component provides a parallax effect for the header image.
            </ThemedText>
          ),
        })}
      </Collapsible>
    </ParallaxScrollView>
  );
}

/**
 * Estilos da tela
 */
const styles = StyleSheet.create({
  // Estilo do ícone do header (posicionamento absoluto para efeito parallax)
  headerImage: {
    color: '#808080',
    bottom: -90,  // Posiciona abaixo do header visível
    left: -35,   // Desloca para a esquerda
    position: 'absolute',
  },
  
  // Container do título (layout horizontal)
  titleContainer: {
    flexDirection: 'row',
    gap: 8,  // Espaçamento entre elementos filhos
  },
});
