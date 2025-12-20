/**
 * Hook useColorScheme - Detecção de Tema do Sistema (Web)
 * 
 * Versão específica para web do hook useColorScheme que suporta
 * renderização estática (SSR - Server-Side Rendering) e hidratação.
 * 
 * Problema resolvido:
 * - Em renderização estática (SSG/SSR), o servidor não conhece o tema do cliente
 * - Retornar null ou tema errado causa "flash" de tema incorreto
 * - Este hook aguarda hidratação no cliente antes de retornar tema real
 * 
 * Solução:
 * - Retorna 'light' (padrão) até que o componente seja hidratado no cliente
 * - Após hidratação, retorna o tema real detectado do sistema
 * 
 * @see https://docs.expo.dev/guides/color-schemes/
 * 
 * @returns 'light' | 'dark' | null - Tema atual (ou 'light' durante SSR)
 * 
 * @example
 * const colorScheme = useColorScheme();
 * // Durante SSR: retorna 'light'
 * // Após hidratação: retorna tema real do sistema
 */
import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * Hook que detecta tema do sistema com suporte a renderização estática
 * 
 * @returns Tema do sistema após hidratação, ou 'light' durante SSR
 */
export function useColorScheme() {
  // Flag que indica se o componente foi hidratado no cliente
  const [hasHydrated, setHasHydrated] = useState(false);

  // Marca como hidratado após primeira renderização no cliente
  useEffect(() => {
    setHasHydrated(true);
  }, []);

  // Obtém tema do sistema usando hook do React Native
  const colorScheme = useRNColorScheme();

  // Se já foi hidratado, retorna tema real
  // Se ainda não foi hidratado (SSR), retorna 'light' como padrão
  // Isso previne "flash" de tema incorreto durante carregamento
  if (hasHydrated) {
    return colorScheme;
  }

  // Padrão durante SSR/hidratação inicial
  return 'light';
}
