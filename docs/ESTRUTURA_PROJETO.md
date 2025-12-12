# Documentação Detalhada da Estrutura do Projeto ServicY

Este documento fornece uma explicação detalhada de cada arquivo e diretório do projeto ServicY, uma aplicação React Native/Expo para conexão entre clientes e profissionais de serviços.

## 📚 Documentação Adicional de Configuração

Para explicações detalhadas sobre arquivos de configuração específicos, consulte:

- **[CONFIGURACAO_PACKAGE.md](./CONFIGURACAO_PACKAGE.md)** - Documentação completa do `package.json` (dependências, scripts, versões)
- **[CONFIGURACAO_APP_JSON.md](./CONFIGURACAO_APP_JSON.md)** - Documentação completa do `app.json` (configurações do Expo)
- **[CONFIGURACAO_TSCONFIG.md](./CONFIGURACAO_TSCONFIG.md)** - Documentação completa do `tsconfig.json` (configurações TypeScript)
- **[CONFIGURACAO_EAS.md](./CONFIGURACAO_EAS.md)** - Documentação completa do `eas.json` (builds e distribuição)

**Nota:** Os arquivos de configuração JavaScript (`babel.config.js`, `metro.config.js`, `eslint.config.js`) agora contêm comentários explicativos inline.

---

## 📁 Arquivos de Configuração (Raiz)

### `.gitignore`
**Descrição:** Define quais arquivos e diretórios o Git deve ignorar ao fazer commit.  
**Conteúdo típico:** `node_modules/`, arquivos de build, logs, arquivos de ambiente com credenciais, cache do Expo, etc.  
**Importância:** Evita que arquivos sensíveis (como credenciais do Firebase) e dependências sejam versionados.

### `app.json`
**Descrição:** Arquivo de configuração principal do Expo que define metadados e configurações da aplicação.  
**Configurações principais:**
- Nome da aplicação: "ServicY"
- Versão: "1.0.0"
- Orientação: portrait (retrato)
- Ícones e splash screens
- Configurações específicas para iOS, Android e Web
- Plugins do Expo (expo-router, expo-splash-screen, expo-web-browser)
- Nova arquitetura do React Native habilitada (`newArchEnabled: true`)

### `babel.config.js`
**Descrição:** Configuração do Babel, transpilador que converte código JavaScript/TypeScript moderno para versões compatíveis.  
**Função:** Define presets e plugins necessários para o Expo e React Native funcionarem corretamente.  
**Importância:** Sem este arquivo, o código não seria transpilado corretamente e a aplicação não funcionaria.

### `eas.json`
**Descrição:** Configuração do EAS (Expo Application Services) Build para gerar builds de produção.  
**Função:** Define perfis de build (development, preview, production) com configurações específicas para iOS e Android.  
**Uso:** Necessário quando você quer gerar APKs/IPAs para distribuição via `eas build`.

### `eslint.config.js`
**Descrição:** Configuração do ESLint, ferramenta de análise estática de código.  
**Função:** Define regras de linting para manter consistência e qualidade do código.  
**Benefícios:** Identifica erros potenciais, força padrões de código e melhora a manutenibilidade.

### `expo-env.d.ts`
**Descrição:** Arquivo de definições de tipos TypeScript específicos do Expo.  
**Função:** Fornece autocomplete e verificação de tipos para APIs e módulos do Expo no TypeScript.  
**Importância:** Melhora a experiência de desenvolvimento com IntelliSense e detecção de erros em tempo de desenvolvimento.

### `FIREBASE_SETUP.md`
**Descrição:** Documentação em Markdown explicando como configurar o Firebase no projeto.  
**Conteúdo:** Passo a passo para criar projeto Firebase, obter credenciais, configurar Firestore, etc.  
**Uso:** Guia de referência para desenvolvedores que estão configurando o projeto pela primeira vez.

### `metro.config.js`
**Descrição:** Configuração do Metro Bundler, o empacotador JavaScript usado pelo React Native/Expo.  
**Função:** Define como o Metro deve processar e empacotar os arquivos do projeto.  
**Personalizações:** Pode incluir configurações para resolver caminhos de módulos, processar assets, etc.

### `package.json`
**Descrição:** Manifesto do projeto Node.js contendo metadados, dependências e scripts.  
**Informações principais:**
- **Nome:** servicy
- **Versão:** 1.0.0
- **Scripts:** Comandos npm como `start`, `android`, `ios`, `lint`, etc.
- **Dependências principais:**
  - `expo` e `expo-router` (framework e roteamento)
  - `@react-native-firebase/*` (Firebase para React Native)
  - `firebase` (SDK web do Firebase)
  - `react-native` e `react` (framework base)
  - Múltiplos pacotes `expo-*` para funcionalidades específicas
- **DevDependencies:** Ferramentas de desenvolvimento (TypeScript, ESLint, etc.)

### `package-lock.json`
**Descrição:** Arquivo gerado automaticamente que fixa versões exatas de todas as dependências.  
**Função:** Garante que todos os desenvolvedores instalem as mesmas versões das dependências.  
**Importância:** Evita problemas de "funciona na minha máquina" causados por versões diferentes.

### `README.md`
**Descrição:** Documentação principal do projeto, geralmente visível no GitHub.  
**Conteúdo típico:** Descrição do projeto, instruções de instalação, como executar, tecnologias usadas, etc.  
**Uso:** Primeiro ponto de referência para novos desenvolvedores ou usuários do projeto.

### `tsconfig.json`
**Descrição:** Configuração do compilador TypeScript.  
**Configurações principais:**
- `strict: true` - Habilita verificações rigorosas de tipo
- `jsx: "react-jsx"` - Configuração para JSX
- `paths: { "@/*": ["./*"] }` - Permite usar `@/` como alias para a raiz do projeto
- `include` - Define quais arquivos devem ser compilados

### `.vscode/settings.json`
**Descrição:** Configurações específicas do editor VS Code para este projeto.  
**Função:** Personaliza comportamento do editor (formatação, extensões recomendadas, etc.) apenas para este workspace.  
**Benefício:** Garante experiência consistente entre desenvolvedores que usam VS Code.

---

## 📱 Telas da Aplicação (app/)

### `app/_layout.tsx`
**Descrição:** Layout raiz da aplicação usando Expo Router.  
**Funções principais:**
- Envolve toda a aplicação com `FirebaseProvider` (disponibiliza Firebase globalmente)
- Configura `ThemeProvider` para temas claro/escuro
- Carrega fontes customizadas (SpaceMono)
- Define todas as rotas da aplicação usando `Stack` do Expo Router
- Configura `StatusBar` para adaptar ao tema

**Importância:** É o ponto de entrada de todas as telas e define a estrutura de navegação.

### `app/+not-found.tsx`
**Descrição:** Tela exibida quando o usuário navega para uma rota que não existe.  
**Função:** Página 404 da aplicação, informa ao usuário que a rota não foi encontrada.  
**UX:** Melhora a experiência do usuário ao invés de mostrar uma tela em branco ou erro.

### `app/ContactRequestScreen.tsx`
**Descrição:** Tela para gerenciar solicitações de contato entre clientes e profissionais.  
**Funcionalidades:**
- Exibe lista de solicitações recebidas/enviadas
- Permite aprovar/rejeitar solicitações (para profissionais)
- Mostra detalhes da solicitação (cliente, serviço, mensagem, etc.)
- Integra com Firestore para buscar e atualizar solicitações

**Fluxo:** Cliente solicita contato → Profissional recebe notificação → Profissional aprova/rejeita

### `app/ForgotPasswordModal.tsx`
**Descrição:** Modal/tela para recuperação de senha via email.  
**Funcionalidades:**
- Campo para inserir email
- Envia email de redefinição usando Firebase Auth
- Feedback visual de sucesso/erro
- Validação de email antes de enviar

**Segurança:** Usa Firebase Auth que gerencia o processo de forma segura.

### `app/HistoryScreen.tsx`
**Descrição:** Tela que exibe o histórico de serviços contratados pelo usuário.  
**Funcionalidades:**
- Lista todas as solicitações de contato do usuário (cliente)
- Mostra status de cada solicitação (pendente, aprovada, rejeitada, concluída)
- Permite visualizar detalhes de serviços anteriores
- Ordenação por data (mais recente primeiro)

**Uso:** Cliente pode revisar serviços anteriores e recontatar profissionais.

### `app/HomeScreen.tsx`
**Descrição:** Tela principal/home da aplicação após login.  
**Funcionalidades:**
- Dashboard com informações principais
- Acesso rápido a funcionalidades (buscar serviços, perfil, histórico)
- Pode exibir serviços em destaque ou recomendações
- Navegação para outras telas principais

**Importância:** Primeira tela que o usuário vê após autenticação, define a experiência inicial.

### `app/LoginScreen.tsx`
**Descrição:** Tela de autenticação para usuários existentes.  
**Funcionalidades:**
- Campos de email e senha
- Validação de formulário
- Integração com Firebase Auth para login
- Link para recuperação de senha
- Link para tela de registro
- Tratamento de erros (email inválido, senha incorreta, etc.)

**Segurança:** Usa Firebase Auth que criptografa senhas e gerencia tokens de autenticação.

### `app/ProfessionalRegistrationScreen.tsx`
**Descrição:** Tela para cadastro de novos profissionais de serviço.  
**Funcionalidades:**
- Formulário completo com dados do profissional:
  - Nome, email, telefone
  - Categoria de serviço (eletricista, encanador, pintor, etc.)
  - Cidade e estado
  - Descrição dos serviços
  - Preços (opcional)
  - Fotos/portfólio
- Validação de campos obrigatórios
- Upload de imagens (usando expo-image-picker)
- Salva dados no Firestore na coleção "profissionais"
- Vincula profissional ao userId do Firebase Auth

**Fluxo:** Usuário autenticado → Preenche dados → Salva no Firestore → Pode receber solicitações

### `app/ProfileScreen.tsx`
**Descrição:** Tela de perfil do usuário com opções de edição.  
**Funcionalidades:**
- Exibe dados do usuário (nome, email, cidade, estado, foto)
- Permite editar informações pessoais
- Upload/atualização de foto de perfil
- Botão para logout
- Verificação se usuário é profissional (mostra opções adicionais)
- Salva alterações no Firestore (coleção "usuarios")

**Integração:** Usa hooks `useAuth` e `useUsuarios` para buscar e atualizar dados.

### `app/RegisterScreen.tsx`
**Descrição:** Tela de registro para novos usuários (clientes).  
**Funcionalidades:**
- Formulário de cadastro (nome, email, senha, confirmação de senha)
- Validação de campos (email válido, senhas coincidem, etc.)
- Criação de conta no Firebase Auth
- Criação de perfil no Firestore (coleção "usuarios")
- Feedback visual de sucesso/erro
- Redirecionamento após registro bem-sucedido

**Fluxo:** Preenche dados → Cria conta Auth → Cria perfil Firestore → Redireciona para Home

### `app/ResultsScreen.tsx`
**Descrição:** Tela que exibe detalhes de um resultado específico de busca.  
**Funcionalidades:**
- Mostra informações detalhadas de um profissional
- Exibe avaliações e comentários
- Permite solicitar contato
- Mostra portfólio/fotos do profissional
- Informações de localização e preços

**Uso:** Acessada quando usuário clica em um resultado da busca.

### `app/SearchResultsScreen.tsx`
**Descrição:** Tela que lista os resultados de busca por serviços/profissionais.  
**Funcionalidades:**
- Lista profissionais filtrados por categoria, cidade, etc.
- Cards com informações resumidas (nome, categoria, avaliação, cidade)
- Filtros adicionais (preço, avaliação mínima)
- Ordenação (por avaliação, preço, etc.)
- Navegação para detalhes do profissional
- Integração com Firestore para buscar profissionais

**Performance:** Usa queries otimizadas do Firestore com filtros e limites.

### `app/SeedDataScreen.tsx`
**Descrição:** Tela de desenvolvimento para popular o banco de dados com dados de teste.  
**Funcionalidades:**
- Cria profissionais fictícios com dados completos
- Cria categorias de serviços
- Cria avaliações de exemplo
- Útil para desenvolvimento e testes
- **Atenção:** Geralmente removida ou desabilitada em produção

**Uso:** Apenas durante desenvolvimento para ter dados para testar a aplicação.

### `app/ServicesScreen.tsx`
**Descrição:** Tela que exibe os serviços/categorias disponíveis na plataforma.  
**Funcionalidades:**
- Lista todas as categorias de serviços (Eletricista, Encanador, Pintor, etc.)
- Cards visuais para cada categoria
- Navegação para busca filtrada por categoria
- Pode exibir número de profissionais por categoria

**UX:** Facilita descoberta de serviços disponíveis na plataforma.

### `app/SplashScreen.tsx`
**Descrição:** Tela de splash/loading inicial do aplicativo.  
**Funcionalidades:**
- Exibida ao abrir o app
- Verifica se usuário está autenticado
- Redireciona para WelcomeScreen (não autenticado) ou HomeScreen (autenticado)
- Mostra logo ou animação de carregamento
- Aguarda inicialização do Firebase

**Performance:** Garante que Firebase esteja pronto antes de navegar.

### `app/WelcomeScreen.tsx`
**Descrição:** Tela de boas-vindas para novos usuários ou usuários não autenticados.  
**Funcionalidades:**
- Apresenta o aplicativo
- Botões para Login e Registro
- Pode incluir onboarding/tutorial
- Primeira impressão do app

**Marketing:** Oportunidade de destacar benefícios e funcionalidades principais.

### `app/(tabs)/_layout.tsx`
**Descrição:** Layout das abas de navegação usando Expo Router.  
**Funcionalidades:**
- Define estrutura de navegação por abas (Tab Navigator)
- Configura ícones e labels das abas
- Define tema e estilo da barra de abas
- Gerencia navegação entre Home e Explore

**UX:** Navegação principal da aplicação, sempre acessível via barra inferior.

### `app/(tabs)/explore.tsx`
**Descrição:** Tela de exploração de serviços na aba "Explore".  
**Funcionalidades:**
- Permite buscar e explorar serviços
- Pode mostrar serviços em destaque
- Filtros e categorias
- Diferente da Home, foca em descoberta

**Diferencial:** Aba dedicada para explorar novos serviços e profissionais.

### `app/(tabs)/index.tsx`
**Descrição:** Tela inicial da aba "Home" (primeira aba).  
**Funcionalidades:**
- Dashboard principal
- Acesso rápido a funcionalidades
- Pode ser similar ou diferente da HomeScreen
- Depende da arquitetura de navegação escolhida

---

## 🎨 Assets (Imagens e Fontes)

### Imagens de Perfil (`assets/*.jpg`)
**Descrição:** Fotos de perfil de profissionais e usuários de exemplo.  
**Arquivos:** `adenilton.jpg`, `calheiro.jpg`, `eletricista.jpg`, `encanador.jpg`, `mario.jpg`, `pintor.jpg`, `valtemir.jpg`, `whellington.jpg`, etc.  
**Uso:** Dados de seed/teste ou imagens padrão para profissionais.

### `assets/default_profile.jpg`
**Descrição:** Imagem padrão exibida quando usuário não tem foto de perfil.  
**Uso:** Fallback visual para melhorar UX.

### `assets/Logo.png` e `assets/LogoWelcome.jpg`
**Descrição:** Logos da aplicação ServicY.  
**Uso:** Exibidos em splash screens, telas de boas-vindas e headers.

### `assets/facebook.png` e `assets/google logo.png`
**Descrição:** Logos para autenticação social (Facebook e Google).  
**Uso:** Botões de login social (se implementado).

### `assets/icon.png`
**Descrição:** Ícone principal da aplicação.  
**Uso:** Ícone do app em dispositivos móveis.

### `assets/images/`
**Descrição:** Diretório com imagens oficiais do Expo/React Native.  
**Arquivos:**
- `icon.png`, `adaptive-icon.png` - Ícones para iOS/Android
- `favicon.png` - Favicon para web
- `splash-icon.png` - Ícone da tela de splash
- `react-logo*.png` - Logos do React (exemplos)

**Uso:** Configurados no `app.json` para serem usados pelo Expo.

### `assets/fonts/SpaceMono-Regular.ttf`
**Descrição:** Fonte customizada SpaceMono.  
**Uso:** Carregada no `_layout.tsx` e usada em componentes de texto.  
**Estilo:** Fonte monoespaçada, útil para código ou interface moderna.

---

## 🧩 Componentes Reutilizáveis

### `components/Collapsible.tsx`
**Descrição:** Componente que permite expandir/colapsar conteúdo.  
**Funcionalidades:**
- Mostra/esconde conteúdo ao clicar
- Animação suave de expansão
- Útil para FAQs, detalhes expandíveis, etc.

**Uso:** Reutilizável em qualquer lugar que precise de conteúdo colapsável.

### `components/ExternalLink.tsx`
**Descrição:** Componente para abrir links externos de forma segura.  
**Funcionalidades:**
- Abre URLs em navegador externo
- Validação de URL
- Feedback visual (ícone de link externo)

**Uso:** Links para sites externos, políticas de privacidade, etc.

### `components/HapticTab.tsx`
**Descrição:** Componente de aba com feedback tátil (haptic feedback).  
**Funcionalidades:**
- Vibração sutil ao tocar (iOS/Android)
- Melhora feedback tátil da interface
- Usa `expo-haptics`

**UX:** Torna a interface mais responsiva e agradável ao toque.

### `components/HelloWave.tsx`
**Descrição:** Componente de animação de onda (exemplo/template).  
**Uso:** Componente de exemplo do template Expo, pode ser removido ou adaptado.

### `components/ParallaxScrollView.tsx`
**Descrição:** Componente de scroll com efeito parallax.  
**Funcionalidades:**
- Scroll com efeito visual parallax
- Header que se move em velocidade diferente do conteúdo
- Efeito visual moderno

**Uso:** Telas com headers grandes ou efeitos visuais especiais.

### `components/ThemedText.tsx`
**Descrição:** Componente de texto que se adapta automaticamente ao tema (claro/escuro).  
**Funcionalidades:**
- Muda cor do texto baseado no tema do sistema
- Suporta diferentes estilos (título, subtítulo, corpo, etc.)
- Integração com `useColorScheme` e `Colors.ts`

**Uso:** Substitui `<Text>` padrão para ter suporte a temas automático.

### `components/ThemedView.tsx`
**Descrição:** Componente de view/container que se adapta ao tema.  
**Funcionalidades:**
- Muda cor de fundo baseado no tema
- Similar ao ThemedText mas para containers

**Uso:** Substitui `<View>` padrão para ter suporte a temas automático.

### `components/ui/IconSymbol.ios.tsx`
**Descrição:** Componente de ícone específico para iOS usando SF Symbols.  
**Funcionalidades:**
- Usa ícones nativos do iOS (SF Symbols)
- Melhor integração visual com iOS
- Requer `expo-symbols`

**Uso:** Apenas em builds iOS para ícones nativos.

### `components/ui/IconSymbol.tsx`
**Descrição:** Componente de ícone genérico (fallback para Android/Web).  
**Funcionalidades:**
- Versão genérica do IconSymbol
- Usa ícones do `@expo/vector-icons` ou outros

**Uso:** Funciona em todas as plataformas.

### `components/ui/TabBarBackground.ios.tsx`
**Descrição:** Componente de fundo da barra de abas específico para iOS.  
**Funcionalidades:**
- Efeito blur nativo do iOS
- Integração com design system do iOS
- Usa `expo-blur`

**Uso:** Apenas em builds iOS para barra de abas nativa.

### `components/ui/TabBarBackground.tsx`
**Descrição:** Componente de fundo da barra de abas genérico.  
**Funcionalidades:**
- Versão genérica do TabBarBackground
- Funciona em Android e Web

**Uso:** Fallback para plataformas que não suportam blur nativo.

---

## ⚙️ Configuração e Firebase

### `config/environment.example.ts`
**Descrição:** Arquivo de exemplo mostrando a estrutura das variáveis de ambiente.  
**Função:** Template para desenvolvedores criarem seu próprio `environment.ts`.  
**Conteúdo:** Estrutura sem valores reais (apenas placeholders).

**Segurança:** Este arquivo pode ser versionado, mas `environment.ts` não deve.

### `config/environment.ts`
**Descrição:** Arquivo com variáveis de ambiente reais (credenciais do Firebase).  
**Conteúdo:**
- `FIREBASE_CONFIG`: Credenciais completas do Firebase (apiKey, authDomain, projectId, etc.)
- `APP_CONFIG`: Configurações da aplicação (nome, versão, ambiente)
- `FIRESTORE_CONFIG`: Nomes das coleções do Firestore

**⚠️ SEGURANÇA CRÍTICA:** Este arquivo contém credenciais sensíveis e **NÃO deve ser versionado** (deve estar no `.gitignore`).

### `config/firebase.ts`
**Descrição:** Arquivo que exporta configurações do Firebase.  
**Função:** Centraliza exportação de `FIREBASE_CONFIG` do `environment.ts`.  
**Nota:** A inicialização real acontece no `FirebaseProvider.tsx`.

**Uso:** Importar configurações em outros arquivos (embora o recomendado seja usar o contexto).

### `config/firebase-init.ts`
**Descrição:** Script de inicialização do Firebase (pode estar obsoleto ou ser usado em casos específicos).  
**Função:** Inicializa Firebase SDK se não estiver usando o Provider.  
**Status:** Pode não ser usado se toda inicialização está no `FirebaseProvider.tsx`.

### `config/FirebaseProvider.tsx`
**Descrição:** Provider React que disponibiliza Firebase para toda a aplicação.  
**Funcionalidades:**
- Inicializa Firebase Auth e Firestore
- Cria contexto React (`FirebaseContext`)
- Fornece hooks `useFirebaseContext()` para acessar `auth` e `db`
- Gerencia estado de inicialização
- Envolve toda a app no `_layout.tsx`

**Importância:** Centraliza inicialização e acesso ao Firebase, evitando múltiplas inicializações.

### `config/firebase-setup-guide.md`
**Descrição:** Guia detalhado de como configurar o Firebase no projeto.  
**Conteúdo:** Passo a passo completo:
1. Criar projeto no Firebase Console
2. Obter credenciais
3. Configurar Firestore
4. Configurar regras de segurança
5. Adicionar credenciais ao `environment.ts`

**Uso:** Referência para setup inicial e troubleshooting.

---

## 📊 Constantes

### `constants/Colors.ts`
**Descrição:** Definição centralizada das cores do tema da aplicação.  
**Estrutura:**
- `Colors.light`: Cores para tema claro
- `Colors.dark`: Cores para tema escuro
- Propriedades: `text`, `background`, `tint`, `icon`, `tabIconDefault`, `tabIconSelected`

**Uso:** Importado por componentes temáticos e hooks para manter consistência visual.

**Benefício:** Facilita mudanças de tema e mantém paleta consistente.

---

## 🎣 Hooks Customizados

### `hooks/useColorScheme.ts`
**Descrição:** Hook que detecta se o sistema está em modo claro ou escuro.  
**Funcionalidades:**
- Usa `useColorScheme` do React Native
- Retorna `'light'`, `'dark'` ou `null`
- Reage a mudanças do tema do sistema

**Uso:** Componentes que precisam adaptar ao tema do sistema.

### `hooks/useColorScheme.web.ts`
**Descrição:** Versão web do hook de tema.  
**Função:** Implementação específica para web (pode usar `window.matchMedia` ou outras APIs web).  
**Uso:** Garante que o hook funcione corretamente na versão web do app.

### `hooks/useFirebase.ts`
**Descrição:** Hooks principais para autenticação e operações no Firestore.  
**Hooks exportados:**
- `useAuth()`: Autenticação (login, registro, logout, estado do usuário)
- `useProfissionais()`: CRUD de profissionais (buscar, adicionar, atualizar, verificar)
- `useUsuarios()`: CRUD de usuários (criar, buscar, atualizar, excluir perfil)
- `useSolicitacoes()`: Gerenciamento de solicitações de contato
- `useAvaliacoes()`: Criação e busca de avaliações de profissionais

**Funcionalidades principais:**
- Estados de loading
- Tratamento de erros
- Integração com Firestore
- Queries otimizadas
- Prevenção de múltiplas execuções simultâneas

**Importância:** Abstrai toda a lógica do Firebase, facilitando uso nas telas.

### `hooks/useThemeColor.ts`
**Descrição:** Hook que retorna cores baseadas no tema atual.  
**Funcionalidades:**
- Recebe nome da cor (ex: 'text', 'background')
- Retorna cor apropriada para tema claro ou escuro
- Usa `useColorScheme` e `Colors.ts`

**Uso:** Componentes que precisam de cores dinâmicas baseadas no tema.

---

## 🔧 Scripts Utilitários

### `scripts/reset-project.js`
**Descrição:** Script para resetar o projeto para configuração inicial.  
**Funcionalidades:**
- Remove arquivos gerados
- Limpa cache
- Restaura arquivos de exemplo
- Útil para começar do zero ou limpar estado

**Uso:** `npm run reset-project` (definido no `package.json`).

### `scripts/setup-firebase.js`
**Descrição:** Script interativo para configurar o Firebase no projeto.  
**Funcionalidades:**
- Pergunta credenciais do Firebase
- Cria/atualiza `environment.ts`
- Valida configurações
- Guia passo a passo

**Uso:** Facilita setup inicial para novos desenvolvedores.

---

## 📝 Tipos TypeScript

### `types/firebase.ts`
**Descrição:** Definições de tipos TypeScript para dados do Firebase.  
**Conteúdo típico:**
- Interfaces para `Profissional`, `Usuario`, `Solicitacao`, `Avaliacao`
- Tipos para documentos do Firestore
- Tipos para queries e operações

**Benefícios:**
- Autocomplete no código
- Verificação de tipos em tempo de compilação
- Documentação implícita da estrutura de dados
- Previne erros de digitação

**Exemplo de tipos:**
```typescript
interface Profissional {
  id?: string;
  userId: string;
  nome: string;
  categoria: string;
  cidade: string;
  estado: string;
  avaliacao: number;
  // ...
}
```

---

## 🔒 Arquivos Adicionais

### `firestore.rules`
**Descrição:** Regras de segurança do Firestore.  
**Função:** Define quem pode ler/escrever em cada coleção.  
**Exemplo de regras:**
- Usuários só podem ler seu próprio perfil
- Profissionais podem atualizar apenas seu próprio perfil
- Solicitações podem ser criadas por qualquer usuário autenticado
- Apenas o profissional pode atualizar status de suas solicitações

**Importância:** Protege dados sensíveis e previne acesso não autorizado.

**⚠️ SEGURANÇA:** Regras mal configuradas podem expor dados ou bloquear funcionalidades legítimas.

---

## 📂 Diretórios Adicionais

### `docs/`
**Descrição:** Diretório para documentação adicional do projeto.  
**Uso:** Este arquivo (`ESTRUTURA_PROJETO.md`) e outros documentos de referência.

### `utils/`
**Descrição:** Diretório para funções utilitárias auxiliares.  
**Status:** Pode estar vazio ou conter helpers (formatação, validação, etc.).

### `node_modules/`
**Descrição:** Dependências instaladas do npm.  
**⚠️ NÃO VERSIONAR:** Sempre ignorado pelo Git (via `.gitignore`).

---

## 🔄 Fluxo de Dados Geral

1. **Autenticação:** `LoginScreen` → `useAuth().login()` → Firebase Auth
2. **Busca de Profissionais:** `SearchResultsScreen` → `useProfissionais().buscarProfissionais()` → Firestore
3. **Solicitação de Contato:** `ContactRequestScreen` → `useSolicitacoes().criarSolicitacao()` → Firestore
4. **Atualização de Perfil:** `ProfileScreen` → `useUsuarios().atualizarPerfilUsuario()` → Firestore
5. **Avaliação:** `ResultsScreen` → `useAvaliacoes().criarAvaliacao()` → Firestore → Atualiza média do profissional

---

## 🎯 Boas Práticas Observadas

1. **Separação de Responsabilidades:** Lógica do Firebase isolada em hooks
2. **TypeScript:** Tipagem forte para prevenir erros
3. **Temas:** Suporte nativo a temas claro/escuro
4. **Componentes Reutilizáveis:** ThemedText, ThemedView, etc.
5. **Segurança:** Credenciais não versionadas, regras do Firestore
6. **Performance:** Queries otimizadas, prevenção de múltiplas execuções
7. **UX:** Loading states, tratamento de erros, feedback visual

---

## 📚 Tecnologias Principais

- **React Native 0.81.4** - Framework mobile
- **Expo 54.0.13** - Plataforma de desenvolvimento
- **Expo Router 6.0.11** - Roteamento baseado em arquivos
- **Firebase 12.6.0** - Backend (Auth + Firestore)
- **TypeScript 5.9.2** - Tipagem estática
- **React 19.1.0** - Biblioteca UI

---

## 🚀 Comandos Úteis

- `npm start` - Inicia servidor de desenvolvimento
- `npm run android` - Executa no Android
- `npm run ios` - Executa no iOS
- `npm run lint` - Verifica erros de código
- `npm run reset-project` - Reseta projeto

---

**Última atualização:** Este documento reflete a estrutura do projeto em sua versão atual.  
**Mantido por:** Equipe de desenvolvimento ServicY

