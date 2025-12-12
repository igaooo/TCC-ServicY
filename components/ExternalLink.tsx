/**
 * Componente ExternalLink - Link para URLs Externas
 * 
 * Componente que abre links externos de forma apropriada para cada plataforma:
 * - Web: Abre em nova aba do navegador (target="_blank")
 * - Mobile (iOS/Android): Abre em navegador in-app usando expo-web-browser
 * 
 * O navegador in-app no mobile permite que o usuário volte facilmente ao app
 * sem perder o contexto, melhorando a experiência do usuário.
 * 
 * @see https://docs.expo.dev/versions/latest/sdk/webbrowser/
 * @see https://docs.expo.dev/router/navigation/linking/
 * 
 * @example
 * <ExternalLink href="https://expo.dev">
 *   <ThemedText type="link">Visite o Expo</ThemedText>
 * </ExternalLink>
 */

import { Href, Link } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { type ComponentProps } from 'react';
import { Platform } from 'react-native';

/**
 * Props do componente ExternalLink
 * 
 * Herda todas as props do Link do expo-router, mas força href a ser uma string
 * (não aceita objetos de rota interna)
 */
type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: Href & string };

/**
 * Componente de Link Externo
 * 
 * Abre URLs externas de forma otimizada para cada plataforma:
 * - Web: Usa comportamento padrão do Link (nova aba)
 * - Mobile: Intercepta o evento e abre em navegador in-app
 * 
 * @param href - URL externa a ser aberta (deve ser uma string válida)
 * @param rest - Outras props do componente Link (children, style, etc.)
 * 
 * @returns Componente Link configurado para abrir URLs externas
 */
export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      // No web, abre em nova aba
      target="_blank"
      
      // Passa todas as outras props (children, style, etc.)
      {...rest}
      
      // URL a ser aberta
      href={href}
      
      // Handler customizado para mobile
      onPress={async (event) => {
        // Apenas no mobile (iOS/Android), intercepta o comportamento padrão
        if (Platform.OS !== 'web') {
          // Previne o comportamento padrão de abrir no navegador padrão
          // Isso permite controlar como o link é aberto
          event.preventDefault();
          
          // Abre o link em um navegador in-app
          // O navegador in-app permite voltar facilmente ao app
          await openBrowserAsync(href);
        }
        // No web, deixa o comportamento padrão do Link funcionar (nova aba)
      }}
    />
  );
}
