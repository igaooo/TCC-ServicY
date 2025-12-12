/**
 * Componente de Ícone Genérico - Fallback para Android e Web
 * 
 * Esta é a versão genérica do componente IconSymbol que é usada em
 * Android e Web (e como fallback quando IconSymbol.ios.tsx não está disponível).
 * 
 * Diferente da versão iOS que usa SF Symbols nativos, esta versão usa
 * Material Icons do @expo/vector-icons, que são ícones do Google Material Design.
 * 
 * IMPORTANTE: Para manter consistência entre plataformas, os nomes dos ícones
 * são baseados em SF Symbols, mas são mapeados manualmente para Material Icons
 * equivalentes através do objeto MAPPING.
 * 
 * @see https://icons.expo.fyi/ - Diretório de ícones do Expo
 * @see https://developer.apple.com/sf-symbols/ - SF Symbols (iOS)
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

/**
 * Tipo que mapeia nomes de SF Symbols para nomes de Material Icons
 */
type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;

/**
 * Tipo que representa apenas os nomes de ícones que estão mapeados
 */
type IconSymbolName = keyof typeof MAPPING;

/**
 * Mapeamento de SF Symbols para Material Icons
 * 
 * Este objeto mapeia os nomes de SF Symbols (usados no iOS) para
 * nomes equivalentes de Material Icons (usados no Android/Web).
 * 
 * Para adicionar novos ícones:
 * 1. Escolha o SF Symbol desejado (ex: 'heart.fill')
 * 2. Encontre o Material Icon equivalente em https://icons.expo.fyi/
 * 3. Adicione o mapeamento aqui: 'heart.fill': 'favorite'
 * 
 * @example
 * const MAPPING = {
 *   'house.fill': 'home',  // Casa preenchida → Home
 *   'paperplane.fill': 'send',  // Avião de papel → Send
 *   // ... mais mapeamentos
 * }
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
} as IconMapping;

/**
 * Componente de Ícone Multiplataforma
 * 
 * Este componente abstrai as diferenças entre plataformas:
 * - iOS: Usa SF Symbols nativos (via IconSymbol.ios.tsx)
 * - Android/Web: Usa Material Icons (esta implementação)
 * 
 * Isso garante:
 * - Aparência consistente em cada plataforma
 * - Uso otimizado de recursos nativos
 * - API unificada para o desenvolvedor
 * 
 * @param name - Nome do ícone baseado em SF Symbols (deve estar em MAPPING)
 * @param size - Tamanho do ícone em pixels (padrão: 24)
 * @param color - Cor do ícone (string ou OpaqueColorValue)
 * @param style - Estilos adicionais para o ícone
 * @param weight - Peso do símbolo (ignorado nesta versão, mas mantido para compatibilidade)
 * 
 * @example
 * // Funciona em todas as plataformas, mas renderiza diferente:
 * <IconSymbol name="house.fill" size={28} color="#007AFF" />
 * // iOS: SF Symbol nativo
 * // Android/Web: Material Icon 'home'
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight; // Parâmetro ignorado nesta implementação, mas mantido para compatibilidade
}) {
  // Renderiza Material Icon com o nome mapeado
  // O MAPPING[name] converte o nome do SF Symbol para o Material Icon equivalente
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
