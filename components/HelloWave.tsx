/**
 * Componente HelloWave - Emoji de Onda
 * 
 * Componente simples de exemplo que exibe um emoji de mão acenando (👋).
 * Este é um componente de template/demonstração do Expo que pode ser usado
 * como exemplo de como criar componentes simples.
 * 
 * Nota: Este componente não tem animação apesar do nome "Wave". Se você quiser
 * adicionar animação de onda, pode usar react-native-reanimated.
 * 
 * @example
 * <HelloWave />
 */

import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';

/**
 * Componente que exibe um emoji de mão acenando
 * 
 * @returns View contendo um ThemedText com emoji 👋
 */
export function HelloWave() {
  return (
    <View>
      {/* Usa ThemedText para suportar temas claro/escuro automaticamente */}
      <ThemedText style={styles.text}>👋</ThemedText>
    </View>
  );
}

/**
 * Estilos do componente
 */
const styles = StyleSheet.create({
  text: {
    fontSize: 28,      // Tamanho grande para o emoji ser visível
    lineHeight: 32,   // Altura da linha ligeiramente maior que o fontSize
    marginTop: -6,    // Ajuste fino de posicionamento vertical (compensa espaçamento)
  },
});
