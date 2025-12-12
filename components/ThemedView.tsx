/**
 * Componente ThemedView - Container com Suporte a Temas
 * 
 * Componente de container (View) que se adapta automaticamente ao tema do sistema
 * (claro/escuro), mudando a cor de fundo conforme o tema atual.
 * 
 * Substitui o componente View padrão do React Native para ter suporte nativo a temas.
 * Útil para criar containers que precisam se adaptar ao tema sem código adicional.
 * 
 * Características:
 * - Adapta cor de fundo automaticamente ao tema
 * - Suporta cores customizadas por tema (lightColor, darkColor)
 * - Mantém todas as props do View padrão
 * - Funciona em conjunto com ThemedText para criar UIs temáticas
 * 
 * @example
 * // Container padrão (adaptado ao tema)
 * <ThemedView>
 *   <ThemedText>Conteúdo</ThemedText>
 * </ThemedView>
 * 
 * // Container com cores customizadas
 * <ThemedView lightColor="#fff" darkColor="#000">
 *   <ThemedText>Conteúdo</ThemedText>
 * </ThemedView>
 */

import { View, type ViewProps } from 'react-native';

import { useThemeColor } from '@/hooks/useThemeColor';

/**
 * Props do componente ThemedView
 * 
 * Estende ViewProps do React Native e adiciona props específicas para temas
 */
export type ThemedViewProps = ViewProps & {
  /** Cor de fundo no tema claro (opcional, usa padrão se não especificado) */
  lightColor?: string;
  /** Cor de fundo no tema escuro (opcional, usa padrão se não especificado) */
  darkColor?: string;
};

/**
 * Componente de Container com Suporte a Temas
 * 
 * Renderiza um View (container) que se adapta automaticamente ao tema do sistema.
 * Usa o hook useThemeColor para obter a cor de fundo apropriada baseada no tema atual.
 * 
 * @param style - Estilos adicionais (pode sobrescrever backgroundColor)
 * @param lightColor - Cor de fundo customizada para tema claro
 * @param darkColor - Cor de fundo customizada para tema escuro
 * @param otherProps - Outras props do View padrão (children, onPress, etc.)
 * 
 * @returns Componente View com cor de fundo adaptada ao tema
 */
export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  // Obtém cor de fundo baseada no tema atual
  // Se lightColor/darkColor forem fornecidos, usa eles; senão, usa cor padrão do tema
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return (
    <View
      style={[
        // Cor de fundo baseada no tema
        { backgroundColor },
        // Estilos customizados (podem sobrescrever backgroundColor)
        style,
      ]}
      {...otherProps}
    />
  );
}
