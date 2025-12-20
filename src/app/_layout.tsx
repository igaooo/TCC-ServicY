/**
 * Layout Raiz da Aplicação (_layout.tsx)
 * 
 * Este é o componente de layout raiz do Expo Router, que define:
 * - A estrutura de navegação da aplicação (Stack Navigator)
 * - O tema (claro/escuro) baseado nas preferências do sistema
 * - O provider do Firebase (disponibiliza Firebase para toda a app)
 * - O carregamento de fontes customizadas
 * - Todas as telas disponíveis na aplicação
 * 
 * O Expo Router usa file-based routing, onde cada arquivo na pasta 'app/'
 * se torna uma rota automaticamente. Este _layout.tsx é o layout raiz que
 * envolve todas as outras rotas.
 * 
 * @see https://docs.expo.dev/router/introduction/
 */

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useColorScheme } from '@/hooks/useColorScheme';
import { FirebaseProvider } from '@/config/FirebaseProvider';

/**
 * Componente RootLayout - Layout Raiz da Aplicação
 * 
 * Este componente:
 * 1. Carrega fontes customizadas
 * 2. Detecta o tema do sistema (claro/escuro)
 * 3. Envolve toda a aplicação com FirebaseProvider
 * 4. Configura o ThemeProvider para temas claro/escuro
 * 5. Define todas as rotas da aplicação usando Stack Navigator
 * 
 * @returns JSX com a estrutura completa da aplicação
 */
export default function RootLayout() {
  // Detecta o tema do sistema (claro ou escuro)
  // Retorna 'light', 'dark' ou null
  const colorScheme = useColorScheme();
  
  // Carrega fontes customizadas de forma assíncrona
  // SpaceMono é uma fonte monoespaçada usada no projeto
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // Se as fontes ainda não foram carregadas, retorna null
  // Isso previne que a UI seja renderizada antes das fontes estarem prontas
  // (carregamento assíncrono de fontes só ocorre em desenvolvimento)
  if (!loaded) {
    return null;
  }

  return (
    // FirebaseProvider: Disponibiliza Firebase (Auth, Firestore) para toda a aplicação
    // Todas as telas e componentes filhos terão acesso ao Firebase via Context
    <FirebaseProvider>
      {/* ThemeProvider: Aplica tema claro ou escuro baseado nas preferências do sistema */}
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        {/* Stack Navigator: Gerencia a navegação entre telas */}
        {/* Cada Stack.Screen define uma rota disponível na aplicação */}
        <Stack>
          {/* Rota de abas (tabs) - navegação principal por abas */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          
          {/* Tela de splash (tela inicial de carregamento) */}
          <Stack.Screen name="SplashScreen" options={{ headerShown: false }} />
          
          {/* Tela de boas-vindas */}
          <Stack.Screen name="WelcomeScreen" options={{ headerShown: false }} />
          
          {/* Tela de login */}
          <Stack.Screen name="LoginScreen" options={{ headerShown: false }} />
          
          {/* Tela de registro/cadastro */}
          <Stack.Screen name="RegisterScreen" options={{ headerShown: false }} />
          
          {/* Tela principal (home) */}
          <Stack.Screen name="HomeScreen" options={{ headerShown: false }} />
          
          {/* Tela de resultados de busca */}
          <Stack.Screen name="SearchResultsScreen" options={{ headerShown: false }} />
          
          {/* Tela de solicitação de contato com profissional */}
          <Stack.Screen name="ContactRequestScreen" options={{ headerShown: false }} />
          
          {/* Tela de denúncia de profissional */}
          <Stack.Screen name="ReportProfessionalScreen" options={{ headerShown: false }} />
          
          {/* Tela de denúncia de cliente */}
          <Stack.Screen name="ReportClientScreen" options={{ headerShown: false }} />
          
          {/* Tela de moderação administrativa */}
          <Stack.Screen name="AdminModerationScreen" options={{ headerShown: false }} />
          
          {/* Tela de disponibilidade do profissional */}
          <Stack.Screen name="ProfessionalAvailabilityScreen" options={{ headerShown: false }} />
          
          {/* Tela de agendamento do cliente */}
          <Stack.Screen name="ClientBookingScreen" options={{ headerShown: false }} />
          
          {/* Tela de favoritos */}
          <Stack.Screen name="FavoritesScreen" options={{ headerShown: false }} />
          
          {/* Tela de perfil do usuário */}
          <Stack.Screen name="ProfileScreen" options={{ headerShown: false }} />
          
          {/* Tela de histórico de serviços */}
          <Stack.Screen name="HistoryScreen" options={{ headerShown: false }} />
          
          {/* Modal de recuperação de senha */}
          <Stack.Screen name="ForgotPasswordModal" options={{ headerShown: false }} />
          
          {/* Tela de registro como profissional */}
          <Stack.Screen name="ProfessionalRegistrationScreen" options={{ headerShown: false }} />
          
          {/* Tela de seed de dados (população do banco com dados de teste) */}
          <Stack.Screen name="SeedDataScreen" options={{ headerShown: false }} />
          
          {/* Rota de fallback: exibida quando nenhuma rota corresponde (404) */}
          <Stack.Screen name="+not-found" />
        </Stack>
        
        {/* StatusBar: Barra de status do sistema (hora, bateria, etc.) */}
        {/* style="auto" adapta automaticamente ao tema (claro/escuro) */}
        <StatusBar style="auto" />
      </ThemeProvider>
    </FirebaseProvider>
  );
}
