/**
 * Hook useThemeColor - Obtém Cores Baseadas no Tema
 * 
 * Hook que retorna cores apropriadas para o tema atual (claro/escuro).
 * Permite usar cores customizadas ou cores padrão do tema.
 * 
 * Funcionalidades:
 * - Detecta tema atual do sistema automaticamente
 * - Permite cores customizadas por tema (light/dark)
 * - Fallback para cores padrão se customizadas não fornecidas
 * - Type-safe: garante que colorName existe em Colors
 * 
 * @see https://docs.expo.dev/guides/color-schemes/
 * 
 * @example
 * // Usar cor padrão do tema
 * const textColor = useThemeColor({}, 'text');
 * 
 * // Usar cor customizada
 * const bgColor = useThemeColor(
 *   { light: '#fff', dark: '#000' },
 *   'background'
 * );
 */

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

/**
 * Hook que retorna cor baseada no tema atual
 * 
 * @param props - Cores customizadas para tema claro e escuro (opcional)
 * @param colorName - Nome da cor padrão a ser usada (deve existir em Colors)
 * 
 * @returns String com cor hexadecimal ou nome de cor
 * 
 * @example
 * // Cor padrão do tema
 * const color = useThemeColor({}, 'text');
 * 
 * // Cor customizada (sobrescreve padrão)
 * const bg = useThemeColor(
 *   { light: '#ffffff', dark: '#000000' },
 *   'background'
 * );
 */
export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark
) {
  // Detecta tema atual (claro/escuro) ou usa 'light' como padrão
  const theme = useColorScheme() ?? 'light';
  
  // Tenta obter cor customizada do props primeiro
  const colorFromProps = props[theme];

  // Se cor customizada foi fornecida, usa ela
  // Senão, usa cor padrão do tema definida em Colors
  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}
