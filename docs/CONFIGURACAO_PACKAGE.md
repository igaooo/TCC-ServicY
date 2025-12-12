# Documentação: package.json

## Descrição
Manifesto do projeto Node.js contendo metadados, dependências e scripts do projeto ServicY.

## Metadados

### `name`
- **Valor:** `"servicy"`
- **Descrição:** Nome interno do pacote npm (não confundir com nome da aplicação)

### `main`
- **Valor:** `"expo-router/entry"`
- **Descrição:** Ponto de entrada da aplicação usando Expo Router
- **Importância:** Define como o Expo inicia a aplicação

### `version`
- **Valor:** `"1.0.0"`
- **Descrição:** Versão atual do projeto (semantic versioning)

### `private`
- **Valor:** `true`
- **Descrição:** Impede publicação acidental no npm

## Scripts

### `start`
- **Comando:** `expo start`
- **Descrição:** Inicia servidor de desenvolvimento do Expo
- **Uso:** Desenvolvimento geral, abre Metro Bundler e QR code

### `start:dev`
- **Comando:** `expo start --dev-client`
- **Descrição:** Inicia com dev client habilitado
- **Uso:** Para builds nativos com ferramentas de desenvolvimento

### `start:web`
- **Comando:** `expo start --web`
- **Descrição:** Inicia versão web da aplicação
- **Uso:** Testar aplicação no navegador

### `android`
- **Comando:** `expo run:android`
- **Descrição:** Compila e executa no Android (requer Android Studio/emulador)
- **Uso:** Testar em dispositivo/emulador Android

### `ios`
- **Comando:** `expo run:ios`
- **Descrição:** Compila e executa no iOS (requer Xcode/Mac)
- **Uso:** Testar em dispositivo/emulador iOS

### `build:android` / `build:ios`
- **Descrição:** Gera build de produção (deprecated, usar EAS Build)
- **Nota:** Método antigo, preferir `eas build`

### `reset-project`
- **Comando:** `node ./scripts/reset-project.js`
- **Descrição:** Reseta projeto para configuração inicial
- **Uso:** Limpar estado e começar do zero

### `lint`
- **Comando:** `expo lint`
- **Descrição:** Executa ESLint para verificar qualidade do código
- **Uso:** Verificar erros e problemas de código

## Dependências Principais

### Framework e Core
- **expo (54.0.13):** Framework principal do Expo
- **expo-router (6.0.11):** Sistema de roteamento baseado em arquivos
- **react (19.1.0):** Biblioteca UI base
- **react-native (0.81.4):** Framework mobile
- **react-dom (19.1.0):** Renderização para web

### Firebase
- **firebase (12.6.0):** SDK web do Firebase (Auth, Firestore)
- **@react-native-firebase/app (23.4.0):** Core do Firebase para RN
- **@react-native-firebase/auth (23.4.0):** Autenticação Firebase
- **@react-native-firebase/firestore (23.4.0):** Banco de dados Firestore

### Navegação
- **@react-navigation/native (7.1.6):** Core de navegação
- **@react-navigation/bottom-tabs (7.3.10):** Navegação por abas
- **@react-navigation/elements (2.3.8):** Elementos de navegação

### Expo Modules
- **expo-blur:** Efeitos de blur (iOS)
- **expo-constants:** Constantes do ambiente Expo
- **expo-dev-client:** Cliente de desenvolvimento
- **expo-font:** Carregamento de fontes customizadas
- **expo-haptics:** Feedback tátil (vibração)
- **expo-image:** Componente de imagem otimizado
- **expo-image-picker:** Seleção de imagens da galeria
- **expo-linear-gradient:** Gradientes lineares
- **expo-linking:** Deep linking e URLs
- **expo-splash-screen:** Tela de splash
- **expo-status-bar:** Barra de status do sistema
- **expo-symbols:** Ícones SF Symbols (iOS)
- **expo-system-ui:** Controle da UI do sistema
- **expo-web-browser:** Abrir URLs em navegador

### React Native Essenciais
- **react-native-gesture-handler:** Gestos e toques
- **react-native-reanimated:** Animações de alto desempenho
- **react-native-safe-area-context:** Áreas seguras (notch, etc.)
- **react-native-screens:** Navegação nativa otimizada
- **react-native-web:** Suporte web para React Native
- **react-native-webview:** Componente WebView

### Utilitários
- **@expo/vector-icons:** Biblioteca de ícones
- **@react-native-async-storage/async-storage:** Armazenamento local
- **tslib:** Utilitários TypeScript

## DevDependencies

### Build e Transpilação
- **@babel/core (7.25.2):** Core do Babel
- **typescript (5.9.2):** Compilador TypeScript

### Type Definitions
- **@types/react (19.1.10):** Tipos TypeScript para React

### Linting
- **eslint (9.25.0):** Linter JavaScript/TypeScript
- **eslint-config-expo (10.0.0):** Configuração ESLint para Expo

### Outros
- **null-loader (4.0.1):** Loader do webpack (para compatibilidade)

## Gerenciamento de Versões

### Símbolos de Versão
- **^ (caret):** Permite atualizações de versão menor e patch (ex: ^15.0.2 permite 15.x.x)
- **~ (tilde):** Permite apenas atualizações de patch (ex: ~15.0.7 permite 15.0.x)
- **Sem prefixo:** Versão exata (ex: 13.15.0)

### Atualizando Dependências
```bash
# Verificar dependências desatualizadas
npm outdated

# Atualizar todas (cuidado!)
npm update

# Atualizar dependência específica
npm install package-name@latest
```

## Instalação

```bash
# Instalar todas as dependências
npm install

# Instalar dependência de produção
npm install package-name

# Instalar dependência de desenvolvimento
npm install --save-dev package-name
```

