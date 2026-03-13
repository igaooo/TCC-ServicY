# Descrição das telas do app (ServicY)

Este app usa **Expo Router** (rotas baseadas em arquivos). Em geral, **cada arquivo em `app/` vira uma rota**.

## Fluxo principal (alto nível)

- **Entrada (Tabs)**: `app/(tabs)/index.tsx` decide o redirecionamento inicial.
  - Usuário autenticado → `HomeScreen`
  - Usuário não autenticado → `SplashScreen` → `WelcomeScreen` → `LoginScreen`

## Telas por arquivo (rotas)

| Arquivo | Rota (aprox.) | Descrição |
|---|---|---|
| `app/_layout.tsx` | (layout raiz) | Define o stack principal e registra as telas/rotas do app; envolve com `FirebaseProvider` e tema. |
| `app/(tabs)/_layout.tsx` | (layout abas) | Define a navegação por abas (Home e Explore). |
| `app/(tabs)/index.tsx` | `/` | “Roteador” inicial: redireciona para `HomeScreen` (logado) ou `SplashScreen` (deslogado). |
| `app/(tabs)/explore.tsx` | `/(tabs)/explore` | Tela “Explore” (conteúdo de template/demonstração do Expo; hoje é mais exemplo do que funcionalidade). |
| `app/SplashScreen.tsx` | `/SplashScreen` | Splash com logo; ao tocar, segue para `WelcomeScreen`. |
| `app/WelcomeScreen.tsx` | `/WelcomeScreen` | Boas-vindas/apresentação; botão “Começar” navega para `LoginScreen`. |
| `app/LoginScreen.tsx` | `/LoginScreen` | Login (Firebase); inclui modo teste (quando Firebase não inicializou) e abre o `ForgotPasswordModal`. |
| `app/RegisterScreen.tsx` | `/RegisterScreen` | Cadastro de usuário (pessoa física/jurídica) com validações e criação de perfil no Firestore. |
| `app/ForgotPasswordModal.tsx` | `/ForgotPasswordModal` (modal) | Modal de recuperação de senha (fluxo em 3 etapas: e-mail → código → nova senha). |
| `app/HomeScreen.tsx` | `/HomeScreen` | Tela principal: lista/busca profissionais, categorias, favoritos, notificações e atalhos para ações (contato, denúncias, etc.). |
| `app/SearchResultsScreen.tsx` | `/SearchResultsScreen` | Resultados da busca: filtra/ordena profissionais, permite favoritar e abrir fluxo de contato. |
| `app/MapScreen.tsx` | `/MapScreen` | Mapa com profissionais próximos: usa localização, filtros e abre o perfil/contato do profissional. |
| `app/ContactRequestScreen.tsx` | `/ContactRequestScreen` | Detalhe do profissional + envio de solicitação/mensagem de contato (mostra avaliações por categoria quando disponível). |
| `app/ClientBookingScreen.tsx` | `/ClientBookingScreen` | Agendamento pelo cliente: escolhe data/horário disponível, informa serviço/descrição/endereço e cria o agendamento. |
| `app/ProfessionalAvailabilityScreen.tsx` | `/ProfessionalAvailabilityScreen` | Disponibilidade do profissional: define janelas/intervalos por data e salva disponibilidade. |
| `app/ServicesScreen.tsx` | `/ServicesScreen` | Gestão de serviços do profissional: adiciona/remove serviços oferecidos e salva no perfil do profissional. |
| `app/FavoritesScreen.tsx` | `/FavoritesScreen` | Lista de profissionais favoritados; permite remover dos favoritos e abrir o fluxo de contato/perfil. |
| `app/ProfileScreen.tsx` | `/ProfileScreen` | Perfil do usuário: visualiza/edita dados, foto, e permite ações de conta (ex.: sair/excluir, quando disponível). |
| `app/HistoryScreen.tsx` | `/HistoryScreen` | Histórico: exibe serviços/solicitações e dados relacionados (inclui mocks e integrações com solicitações/avaliações/mensagens). |
| `app/ChatListScreen.tsx` | `/ChatListScreen` | Lista de conversas do usuário (tempo real), com contagem de não lidas e acesso ao chat individual. |
| `app/ChatScreen.tsx` | `/ChatScreen` | Chat individual: mensagens em tempo real, envio e anexos (imagem/arquivo), leitura e scroll automático. |
| `app/ChatSearchScreen.tsx` | `/ChatSearchScreen` | Busca global em mensagens/conversas do usuário por texto e atalho para abrir o chat correspondente. |
| `app/ProfessionalRegistrationScreen.tsx` | `/ProfessionalRegistrationScreen` | Cadastro do usuário como profissional (profissão/descrição) e criação do registro de profissional no Firestore. |
| `app/ReportProfessionalScreen.tsx` | `/ReportProfessionalScreen` | Denúncia de profissional: seleciona motivo, descreve o caso e envia para moderação. |
| `app/ReportClientScreen.tsx` | `/ReportClientScreen` | Denúncia de cliente: seleciona motivo, descreve o caso e envia para moderação. |
| `app/AdminModerationScreen.tsx` | `/AdminModerationScreen` | Moderação administrativa de denúncias: lista, filtra por status e atualiza (resolver/rejeitar). |
| `app/DashboardScreen.tsx` | `/DashboardScreen` | Dashboard do profissional: métricas/estatísticas (serviços, avaliações, comparativos e gráficos). |
| `app/SeedDataScreen.tsx` | `/SeedDataScreen` | Tela utilitária para popular/limpar dados de exemplo (seed) no Firestore (profissionais, etc.). |
| `app/+not-found.tsx` | (fallback) | Tela exibida quando o usuário acessa uma rota inexistente. |

