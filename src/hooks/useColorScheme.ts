/**
 * Hook useColorScheme - Detecção de Tema do Sistema (Mobile)
 * 
 * Re-exporta o hook useColorScheme do React Native para uso em componentes mobile.
 * Este hook detecta automaticamente se o sistema está em modo claro ou escuro.
 * 
 * No React Native (iOS/Android), o hook nativo já funciona corretamente.
 * Para web, existe uma versão específica em useColorScheme.web.ts que
 * lida com renderização estática e hidratação.
 * 
 * @returns 'light' | 'dark' | null - Tema atual do sistema ou null se não detectado
 * 
 * @see https://reactnative.dev/docs/usecolorscheme
 * 
 * @example
 * const colorScheme = useColorScheme();
 * const backgroundColor = colorScheme === 'dark' ? '#000' : '#fff';
 */
export { useColorScheme } from 'react-native';
