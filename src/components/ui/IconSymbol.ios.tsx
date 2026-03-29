/**
 * Componente de Ícone para iOS - SF Symbols Nativo
 * 
 * Esta é a versão específica para iOS do componente IconSymbol.
 * Usa SF Symbols nativos do iOS através do expo-symbols, proporcionando
 * ícones nativos que se integram perfeitamente com o design system do iOS.
 * 
 * SF Symbols são os ícones oficiais da Apple, disponíveis desde iOS 13+.
 * Eles se adaptam automaticamente ao tema (claro/escuro) e suportam diferentes pesos.
 * 
 * @see https://developer.apple.com/sf-symbols/
 * @see https://docs.expo.dev/versions/latest/sdk/symbols/
 * 
 * Nota: O React Native automaticamente usa este arquivo quando a extensão é .ios.tsx
 * e a plataforma é iOS. Para outras plataformas, usa IconSymbol.tsx.
 */

import { SymbolView, SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { StyleProp, ViewStyle } from 'react-native';

/**
 * Componente de Ícone usando SF Symbols nativos
 * 
 * @param name - Nome do símbolo SF (ex: 'house.fill', 'paperplane.fill')
 * @param size - Tamanho do ícone em pixels (padrão: 24)
 * @param color - Cor do ícone (string hexadecimal ou nome de cor)
 * @param style - Estilos adicionais para o container do ícone
 * @param weight - Peso do símbolo: 'ultralight', 'thin', 'light', 'regular', 
 *                 'medium', 'semibold', 'bold', 'heavy', 'black' (padrão: 'regular')
 * 
 * @example
 * <IconSymbol name="house.fill" size={28} color="#007AFF" weight="bold" />
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = 'regular',
}: {
  name: SymbolViewProps['name'];
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  return (
    <SymbolView
      // Peso do símbolo (espessura da linha)
      weight={weight}
      
      // Cor do ícone (tint)
      tintColor={color}
      
      // Modo de redimensionamento: mantém proporção e ajusta para caber
      resizeMode="scaleAspectFit"
      
      // Nome do símbolo SF (deve existir no sistema iOS)
      name={name}
      
      // Estilos: tamanho fixo + estilos customizados
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    />
  );
}
