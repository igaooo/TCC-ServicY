/**
 * Componente HapticTab - Botão de Aba com Feedback Tátil
 * 
 * Wrapper customizado para botões da barra de abas que adiciona feedback tátil
 * (haptic feedback) quando o usuário toca nas abas no iOS.
 * 
 * O feedback tátil é uma vibração sutil que confirma ao usuário que o toque
 * foi registrado, melhorando a experiência e tornando a interface mais responsiva.
 * 
 * Características:
 * - Feedback tátil leve no iOS quando pressiona a aba
 * - Mantém todas as funcionalidades padrão do botão de aba
 * - Não afeta Android/Web (haptic feedback é principalmente útil no iOS)
 * 
 * @see https://docs.expo.dev/versions/latest/sdk/haptics/
 * 
 * @example
 * // Usado automaticamente no _layout.tsx das abas:
 * <Tabs screenOptions={{ tabBarButton: HapticTab }} />
 */

import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';

/**
 * Componente de Botão de Aba com Haptic Feedback
 * 
 * Envolve o botão padrão da barra de abas e adiciona feedback tátil
 * quando o usuário pressiona a aba no iOS.
 * 
 * @param props - Todas as props padrão de um botão de aba do React Navigation
 * 
 * @returns PlatformPressable com handler customizado para feedback tátil
 */
export function HapticTab(props: BottomTabBarButtonProps) {
  return (
    <PlatformPressable
      // Passa todas as props padrão do botão de aba
      {...props}
      
      // Handler que é chamado quando o usuário pressiona a aba
      onPressIn={(ev) => {
        // Apenas no iOS, adiciona feedback tátil
        // O feedback tátil no iOS é mais refinado e útil que no Android
        if (process.env.EXPO_OS === 'ios') {
          // Adiciona feedback tátil leve quando pressiona a aba
          // ImpactFeedbackStyle.Light = vibração sutil e rápida
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        
        // Chama o handler original se existir (preserva comportamento padrão)
        props.onPressIn?.(ev);
      }}
    />
  );
}
