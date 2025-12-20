/**
 * Componente ThemedText - Texto com Suporte a Temas
 * 
 * Componente de texto que se adapta automaticamente ao tema do sistema (claro/escuro).
 * Substitui o componente Text padrão do React Native para ter suporte nativo a temas.
 * 
 * Características:
 * - Adapta cor do texto automaticamente ao tema
 * - Suporta cores customizadas por tema (lightColor, darkColor)
 * - Vários tipos pré-definidos (title, subtitle, link, etc.)
 * - Mantém todas as props do Text padrão
 * 
 * @example
 * // Texto padrão (adaptado ao tema)
 * <ThemedText>Texto normal</ThemedText>
 * 
 * // Título
 * <ThemedText type="title">Título Grande</ThemedText>
 * 
 * // Texto com cores customizadas
 * <ThemedText lightColor="#000" darkColor="#fff">Texto customizado</ThemedText>
 */

import { StyleSheet, Text, type TextProps } from 'react-native';

import { useThemeColor } from '@/hooks/useThemeColor';

/**
 * Props do componente ThemedText
 * 
 * Estende TextProps do React Native e adiciona props específicas para temas
 */
export type ThemedTextProps = TextProps & {
  /** Cor do texto no tema claro (opcional, usa padrão se não especificado) */
  lightColor?: string;
  /** Cor do texto no tema escuro (opcional, usa padrão se não especificado) */
  darkColor?: string;
  /** Tipo de texto que define tamanho, peso e estilo */
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

/**
 * Componente de Texto com Suporte a Temas
 * 
 * Renderiza texto que se adapta automaticamente ao tema do sistema.
 * Usa o hook useThemeColor para obter a cor apropriada baseada no tema atual.
 * 
 * @param style - Estilos adicionais (sobrescreve estilos do tipo)
 * @param lightColor - Cor customizada para tema claro
 * @param darkColor - Cor customizada para tema escuro
 * @param type - Tipo de texto (define tamanho, peso, etc.)
 * @param rest - Outras props do Text padrão (children, numberOfLines, etc.)
 * 
 * @returns Componente Text com cor e estilos adaptados ao tema
 */
export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  // Obtém cor do texto baseada no tema atual
  // Se lightColor/darkColor forem fornecidos, usa eles; senão, usa cor padrão do tema
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        // Cor baseada no tema
        { color },
        
        // Estilos baseados no tipo de texto
        // Apenas um tipo é aplicado por vez
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        
        // Estilos customizados (podem sobrescrever estilos do tipo)
        style,
      ]}
      {...rest}
    />
  );
}

/**
 * Estilos pré-definidos para cada tipo de texto
 */
const styles = StyleSheet.create({
  // Texto padrão - tamanho médio, peso normal
  default: {
    fontSize: 16,
    lineHeight: 24,
  },
  
  // Texto padrão em negrito - útil para destacar texto normal
  defaultSemiBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600', // Semi-bold (meio negrito)
  },
  
  // Título principal - grande e em negrito
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  
  // Subtítulo - médio-grande e em negrito
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  
  // Link - estilo de link com cor azul (sobrescreve cor do tema)
  link: {
    lineHeight: 30,
    fontSize: 16,
    color: '#0a7ea4', // Cor azul fixa para links (não adapta ao tema)
  },
});
