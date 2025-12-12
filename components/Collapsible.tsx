/**
 * Componente Collapsible - Conteúdo Expansível/Colapsável
 * 
 * Componente que permite expandir e colapsar conteúdo com animação visual.
 * Útil para:
 * - FAQs (Perguntas Frequentes)
 * - Seções de ajuda
 * - Detalhes expandíveis
 * - Menus acordeon
 * 
 * Características:
 * - Ícone de seta que rotaciona quando expandido
 * - Título clicável para expandir/colapsar
 * - Suporte a temas claro/escuro
 * - Estado gerenciado internamente
 * 
 * @example
 * <Collapsible title="Como funciona?">
 *   <ThemedText>Explicação detalhada aqui...</ThemedText>
 * </Collapsible>
 */

import { PropsWithChildren, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

/**
 * Componente Collapsible
 * 
 * Exibe um título clicável com um ícone de seta. Ao clicar, expande/colapsa
 * o conteúdo filho. O ícone rotaciona 90 graus quando expandido.
 * 
 * @param children - Conteúdo a ser exibido quando expandido
 * @param title - Texto do título (sempre visível)
 * 
 * @returns Componente com título clicável e conteúdo condicional
 */
export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  // Estado que controla se o conteúdo está expandido ou colapsado
  const [isOpen, setIsOpen] = useState(false);
  
  // Detecta tema atual para escolher cor do ícone
  const theme = useColorScheme() ?? 'light';

  return (
    <ThemedView>
      {/* Botão clicável que contém o ícone e título */}
      <TouchableOpacity
        style={styles.heading}
        onPress={() => setIsOpen((value) => !value)}
        activeOpacity={0.8} // Opacidade quando pressionado (feedback visual)
      >
        {/* Ícone de seta que rotaciona quando expandido */}
        <IconSymbol
          name="chevron.right"
          size={18}
          weight="medium"
          color={theme === 'light' ? Colors.light.icon : Colors.dark.icon}
          // Rotaciona 90 graus quando expandido (seta aponta para baixo)
          style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}
        />

        {/* Título em negrito */}
        <ThemedText type="defaultSemiBold">{title}</ThemedText>
      </TouchableOpacity>
      
      {/* Conteúdo exibido apenas quando isOpen é true */}
      {/* Renderização condicional: só mostra children quando expandido */}
      {isOpen && <ThemedView style={styles.content}>{children}</ThemedView>}
    </ThemedView>
  );
}

/**
 * Estilos do componente
 */
const styles = StyleSheet.create({
  // Container do título (ícone + texto)
  heading: {
    flexDirection: 'row',  // Layout horizontal
    alignItems: 'center',    // Alinha verticalmente ao centro
    gap: 6,                 // Espaçamento entre ícone e texto
  },
  
  // Container do conteúdo expandido
  content: {
    marginTop: 6,      // Espaçamento superior (separação do título)
    marginLeft: 24,     // Indentação para alinhar com o texto do título (não o ícone)
  },
});
