# 🛠️ Stack Tecnológica e Complicações do Projeto ServicY

## 📋 Índice

1. [Stack Tecnológica Completa](#stack-tecnológica-completa)
2. [Versões Específicas](#versões-específicas)
3. [Lista Completa de Bibliotecas](#lista-completa-de-bibliotecas)
4. [Explicações Detalhadas](#explicações-detalhadas)
5. [Complicações Enfrentadas](#complicações-enfrentadas)

---

## 🚀 Stack Tecnológica Completa

### Core Framework e Linguagem

#### React Native

- **Versão**: 0.81.4
- **Descrição**: Framework JavaScript para desenvolvimento de aplicativos móveis multiplataforma (iOS, Android, Web)
- **Uso no projeto**: Base fundamental do aplicativo, permitindo código único para múltiplas plataformas

#### React

- **Versão**: 19.1.0
- **Descrição**: Biblioteca JavaScript para construção de interfaces de usuário
- **Uso no projeto**: Utilizado para criar componentes reutilizáveis e gerenciar o estado da aplicação

#### TypeScript

- **Versão**: ~5.9.2
- **Descrição**: Superset do JavaScript que adiciona tipagem estática
- **Uso no projeto**: Garante maior segurança de tipos, melhor autocomplete e detecção precoce de erros

### Plataforma de Desenvolvimento

#### Visual Studio Code

- **Versão**: 1.85+ (versão mais recente)
- **Descrição**: Editor de código-fonte desenvolvido pela Microsoft, amplamente utilizado para desenvolvimento JavaScript/TypeScript e React Native
- **Uso no projeto**: IDE principal para edição de código, debug, controle de versão Git e gerenciamento de extensões essenciais para o desenvolvimento

#### Expo Go

- **Versão**: 54.0+ (versão mais recente compatível com Expo SDK 54)
- **Descrição**: Aplicativo mobile oficial do Expo disponível para iOS e Android que permite testar aplicativos Expo diretamente no dispositivo físico
- **Uso no projeto**: Permite executar e testar o aplicativo em dispositivos móveis reais sem necessidade de build nativo, facilitando o desenvolvimento e testes rápidos

#### Android Studio

- **Versão**: 2024.2+ (versão mais recente)
- **Descrição**: IDE oficial desenvolvida pelo Google para desenvolvimento de aplicativos Android, baseada no IntelliJ IDEA
- **Uso no projeto**: Utilizado para configuração do ambiente de desenvolvimento Android, gerenciamento de emuladores, debug de builds nativos, e configuração de módulos nativos quando necessário

#### Expo Router

- **Versão**: ~6.0.11
- **Descrição**: Sistema de roteamento baseado em arquivos inspirado no Next.js
- **Uso no projeto**: Gerencia a navegação da aplicação através da estrutura de pastas, simplificando o roteamento

#### Expo Dev Client

- **Versão**: ~6.0.17
- **Descrição**: Cliente de desenvolvimento personalizado para Expo que permite usar módulos nativos customizados
- **Uso no projeto**: Permite desenvolvimento com módulos nativos sem precisar fazer rebuild completo

### Backend e Banco de Dados

#### Firebase SDK

- **Versão**: ^12.6.0
- **Descrição**: SDK JavaScript oficial do Firebase para web e React Native
- **Uso no projeto**: Utilizado para inicialização e comunicação com serviços Firebase (Auth e Firestore)

#### @react-native-firebase/app

- **Versão**: ^23.4.0
- **Descrição**: Módulo nativo do Firebase para React Native (wrapper nativo)
- **Uso no projeto**: Fornece integração nativa do Firebase para React Native

#### @react-native-firebase/auth

- **Versão**: ^23.4.0
- **Descrição**: Módulo de autenticação nativo do Firebase para React Native
- **Uso no projeto**: Gerencia autenticação de usuários com email/senha

#### @react-native-firebase/firestore

- **Versão**: ^23.4.0
- **Descrição**: Módulo do Firestore (banco de dados NoSQL) nativo para React Native
- **Uso no projeto**: Armazena e sincroniza dados em tempo real do aplicativo

### Navegação

#### @react-navigation/native

- **Versão**: ^7.1.6
- **Descrição**: Biblioteca de navegação para React Native
- **Uso no projeto**: Gerencia a navegação entre telas e stacks

#### @react-navigation/bottom-tabs

- **Versão**: ^7.3.10
- **Descrição**: Navegador de abas inferior para React Navigation
- **Uso no projeto**: Implementa a navegação por abas na interface principal

#### @react-navigation/elements

- **Versão**: ^2.3.8
- **Descrição**: Componentes e elementos UI para React Navigation
- **Uso no projeto**: Fornece elementos visuais padronizados para navegação

### UI/UX e Componentes Visuais

#### expo-linear-gradient

- **Versão**: ~15.0.7
- **Descrição**: Componente para criar gradientes lineares
- **Uso no projeto**: Adiciona gradientes visuais modernos nas telas

#### expo-image

- **Versão**: ~3.0.9
- **Descrição**: Componente de imagem otimizado para React Native
- **Uso no projeto**: Renderiza imagens de forma eficiente, com cache e lazy loading

#### expo-blur

- **Versão**: ~15.0.7
- **Descrição**: Componente para aplicar efeitos de desfoque (blur)
- **Uso no projeto**: Cria efeitos visuais de desfoque em elementos da interface

#### expo-haptics

- **Versão**: ~15.0.7
- **Descrição**: API para feedback háptico (vibração) em dispositivos móveis
- **Uso no projeto**: Fornece feedback tátil ao usuário em interações importantes

#### react-native-reanimated

- **Versão**: ~4.1.1
- **Descrição**: Biblioteca de animações de alta performance para React Native
- **Uso no projeto**: Cria animações fluidas e performáticas na interface

#### @expo/vector-icons

- **Versão**: ^15.0.2
- **Descrição**: Conjunto completo de ícones vetoriais
- **Uso no projeto**: Fornece ícones consistentes em toda a aplicação

#### expo-symbols

- **Versão**: ~1.0.7
- **Descrição**: Sistema de símbolos nativos da Apple para iOS
- **Uso no projeto**: Usa símbolos nativos quando disponíveis (principalmente iOS)

### Funcionalidades e Utilitários

#### expo-image-picker

- **Versão**: ~17.0.8
- **Descrição**: API para seleção de imagens da galeria ou câmera
- **Uso no projeto**: Permite que usuários façam upload de fotos de perfil

#### expo-web-browser

- **Versão**: ~15.0.8
- **Descrição**: API para abrir URLs no navegador padrão do dispositivo
- **Uso no projeto**: Abre links externos em navegadores nativos

#### react-native-webview

- **Versão**: 13.15.0
- **Descrição**: Componente WebView para renderizar conteúdo web
- **Uso no projeto**: Permite visualizar conteúdo web dentro do aplicativo

#### @react-native-async-storage/async-storage

- **Versão**: ^2.2.0
- **Descrição**: Armazenamento local assíncrono e persistente
- **Uso no projeto**: Armazena dados localmente no dispositivo (cache, preferências)

#### react-native-gesture-handler

- **Versão**: ~2.28.0
- **Descrição**: Biblioteca para reconhecimento de gestos nativos
- **Uso no projeto**: Habilita gestos como swipe, pinch, pan com performance nativa

#### react-native-safe-area-context

- **Versão**: ~5.6.0
- **Descrição**: Biblioteca para lidar com áreas seguras (notch, barras do sistema)
- **Uso no projeto**: Garante que conteúdo não fique oculto por elementos do sistema

#### react-native-screens

- **Versão**: ~4.16.0
- **Descrição**: Implementação nativa de screens para React Navigation
- **Uso no projeto**: Melhora performance de navegação usando componentes nativos

### Outros Módulos Expo

#### expo-constants

- **Versão**: ~18.0.9
- **Descrição**: API para acessar constantes do sistema e configurações do app
- **Uso no projeto**: Acessa informações sobre o dispositivo e build

#### expo-font

- **Versão**: ~14.0.8
- **Descrição**: API para carregar fontes customizadas
- **Uso no projeto**: Carrega fontes personalizadas no aplicativo

#### expo-splash-screen

- **Versão**: ~31.0.10
- **Descrição**: API para controlar a tela de splash
- **Uso no projeto**: Gerencia a tela de inicialização do aplicativo

#### expo-status-bar

- **Versão**: ~3.0.8
- **Descrição**: Componente para controlar a barra de status
- **Uso no projeto**: Customiza aparência da barra de status

#### expo-system-ui

- **Versão**: ~6.0.7
- **Descrição**: API para controlar elementos da UI do sistema
- **Uso no projeto**: Gerencia elementos da interface do sistema operacional

#### expo-linking

- **Versão**: ~8.0.8
- **Descrição**: API para deep linking e URLs universais
- **Uso no projeto**: Permite que o app responda a links e URLs

### Web Support

#### react-native-web

- **Versão**: ^0.21.0
- **Descrição**: Port dos componentes React Native para web
- **Uso no projeto**: Permite que o app funcione em navegadores web

#### react-dom

- **Versão**: 19.1.0
- **Descrição**: Renderizador React para DOM
- **Uso no projeto**: Necessário para renderização web do React Native

### Ferramentas de Desenvolvimento

#### ESLint

- **Versão**: ^9.25.0
- **Descrição**: Ferramenta de linting para JavaScript/TypeScript
- **Uso no projeto**: Identifica e corrige problemas de código

#### eslint-config-expo

- **Versão**: ~10.0.0
- **Descrição**: Configuração ESLint otimizada para projetos Expo
- **Uso no projeto**: Fornece regras de linting específicas para Expo

#### @babel/core

- **Versão**: ^7.25.2
- **Descrição**: Compilador JavaScript (transpiler)
- **Uso no projeto**: Converte código TypeScript/JavaScript moderno para compatibilidade

#### @types/react

- **Versão**: ~19.1.10
- **Descrição**: Definições de tipos TypeScript para React
- **Uso no projeto**: Fornece tipagem TypeScript para React

#### tslib

- **Versão**: ^2.8.1
- **Descrição**: Biblioteca auxiliar para TypeScript
- **Uso no projeto**: Otimiza tamanho do bundle ao usar helpers do TypeScript

#### null-loader

- **Versão**: ^4.0.1
- **Descrição**: Loader do webpack que retorna módulo vazio
- **Uso no projeto**: Ignora módulos específicos durante o build

---

## 📦 Versões Específicas

### Principais Dependências

| Tecnologia                       | Versão  | Tipo      |
| -------------------------------- | ------- | --------- |
| React                            | 19.1.0  | Core      |
| React Native                     | 0.81.4  | Core      |
| Expo                             | 54.0.13 | Framework |
| TypeScript                       | ~5.9.2  | Linguagem |
| Firebase SDK                     | ^12.6.0 | Backend   |
| @react-native-firebase/app       | ^23.4.0 | Backend   |
| @react-native-firebase/auth      | ^23.4.0 | Backend   |
| @react-native-firebase/firestore | ^23.4.0 | Backend   |
| Expo Router                      | ~6.0.11 | Navegação |
| React Navigation                 | ^7.1.6  | Navegação |
| React Native Reanimated          | ~4.1.1  | Animação  |
| React Native Gesture Handler     | ~2.28.0 | Gestos    |

### Notação de Versão

- **Versão exata** (ex: `19.1.0`): Versão específica fixa
- **~** (ex: `~15.0.7`): Permite atualizações de patch (15.0.7 → 15.0.8, mas não 15.1.0)
- **^** (ex: `^12.6.0`): Permite atualizações de minor e patch (12.6.0 → 12.9.0, mas não 13.0.0)

---

## 📚 Lista Completa de Bibliotecas

Esta seção apresenta uma lista completa e organizada de todas as bibliotecas utilizadas no projeto, separadas por dependências de produção e desenvolvimento.

### Dependências de Produção

| Biblioteca                                  | Versão   | Categoria        |
| ------------------------------------------- | -------- | ---------------- |
| `@expo/vector-icons`                        | ^15.0.2  | UI/Icons         |
| `@react-native-async-storage/async-storage` | ^2.2.0   | Armazenamento    |
| `@react-native-firebase/app`                | ^23.4.0  | Backend/Firebase |
| `@react-native-firebase/auth`               | ^23.4.0  | Backend/Firebase |
| `@react-native-firebase/firestore`          | ^23.4.0  | Backend/Firebase |
| `@react-navigation/bottom-tabs`             | ^7.3.10  | Navegação        |
| `@react-navigation/elements`                | ^2.3.8   | Navegação        |
| `@react-navigation/native`                  | ^7.1.6   | Navegação        |
| `expo`                                      | 54.0.13  | Framework        |
| `expo-blur`                                 | ~15.0.7  | UI/Visual        |
| `expo-constants`                            | ~18.0.9  | Utilitários      |
| `expo-dev-client`                           | ~6.0.17  | Desenvolvimento  |
| `expo-font`                                 | ~14.0.8  | UI/Fontes        |
| `expo-haptics`                              | ~15.0.7  | UX/Feedback      |
| `expo-image`                                | ~3.0.9   | UI/Imagens       |
| `expo-image-picker`                         | ~17.0.8  | Funcionalidades  |
| `expo-linear-gradient`                      | ~15.0.7  | UI/Visual        |
| `expo-linking`                              | ~8.0.8   | Funcionalidades  |
| `expo-router`                               | ~6.0.11  | Navegação        |
| `expo-splash-screen`                        | ~31.0.10 | UI/Splash        |
| `expo-status-bar`                           | ~3.0.8   | UI/Status        |
| `expo-symbols`                              | ~1.0.7   | UI/Icons         |
| `expo-system-ui`                            | ~6.0.7   | UI/Sistema       |
| `expo-web-browser`                          | ~15.0.8  | Funcionalidades  |
| `firebase`                                  | ^12.6.0  | Backend/Firebase |
| `react`                                     | 19.1.0   | Core             |
| `react-dom`                                 | 19.1.0   | Core/Web         |
| `react-native`                              | 0.81.4   | Core             |
| `react-native-gesture-handler`              | ~2.28.0  | Interações       |
| `react-native-reanimated`                   | ~4.1.1   | UI/Animações     |
| `react-native-safe-area-context`            | ~5.6.0   | UI/Layout        |
| `react-native-screens`                      | ~4.16.0  | Navegação        |
| `react-native-web`                          | ^0.21.0  | Core/Web         |
| `react-native-webview`                      | 13.15.0  | Funcionalidades  |
| `tslib`                                     | ^2.8.1   | TypeScript       |

**Total: 35 dependências de produção**

### Dependências de Desenvolvimento

| Biblioteca           | Versão   | Categoria           |
| -------------------- | -------- | ------------------- |
| `@babel/core`        | ^7.25.2  | Build/Transpiler    |
| `@types/react`       | ~19.1.10 | TypeScript/Types    |
| `eslint`             | ^9.25.0  | Qualidade de Código |
| `eslint-config-expo` | ~10.0.0  | Qualidade de Código |
| `null-loader`        | ^4.0.1   | Build/Webpack       |
| `typescript`         | ~5.9.2   | Linguagem           |

**Total: 6 dependências de desenvolvimento**

### Resumo por Categoria

#### Core e Framework

- `react`, `react-dom`, `react-native`, `expo`, `typescript`, `tslib`

#### Backend e Firebase

- `firebase`, `@react-native-firebase/app`, `@react-native-firebase/auth`, `@react-native-firebase/firestore`

#### Navegação

- `expo-router`, `@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/elements`, `react-native-screens`

#### UI e Componentes Visuais

- `expo-image`, `expo-blur`, `expo-linear-gradient`, `@expo/vector-icons`, `expo-symbols`, `expo-font`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui`, `react-native-safe-area-context`

#### Funcionalidades e Utilitários

- `expo-image-picker`, `expo-web-browser`, `expo-linking`, `react-native-webview`, `@react-native-async-storage/async-storage`, `expo-constants`

#### Animações e Interações

- `react-native-reanimated`, `react-native-gesture-handler`, `expo-haptics`

#### Web Support

- `react-native-web`, `react-dom`

#### Desenvolvimento

- `expo-dev-client`

#### Ferramentas de Desenvolvimento

- `@babel/core`, `eslint`, `eslint-config-expo`, `@types/react`, `null-loader`

---

## 📖 Explicações Detalhadas

### Arquitetura do Projeto

O ServicY é um aplicativo mobile desenvolvido com **React Native** e **Expo**, utilizando **TypeScript** para maior segurança de tipos. O projeto segue uma arquitetura **100% frontend**, utilizando o **Firebase** como Backend as a Service (BaaS), eliminando a necessidade de um servidor próprio.

### Fluxo de Dados

```
App React Native (TypeScript)
    ↓
FirebaseProvider (Context API)
    ↓
Hooks Customizados (useFirebase.ts)
    ↓
Firebase SDK / @react-native-firebase
    ↓
Firebase Services (Auth + Firestore)
    ↓
Google Cloud Platform
```

### Sistema de Navegação

O projeto utiliza **Expo Router** (~6.0.11), que implementa roteamento baseado em arquivos. A estrutura de pastas no diretório `app/` define automaticamente as rotas da aplicação, similar ao Next.js. Isso elimina a necessidade de configuração manual de rotas.

### Gerenciamento de Estado

O estado global é gerenciado através do **Context API** do React, especificamente através do `FirebaseProvider`, que centraliza a inicialização e disponibilização das instâncias do Firebase (Auth e Firestore) para toda a aplicação.

### Banco de Dados

O **Cloud Firestore** é um banco de dados NoSQL orientado a documentos que oferece sincronização em tempo real, escalabilidade automática e suporte offline. Os dados são organizados em coleções e documentos, permitindo consultas flexíveis e eficientes.

### Autenticação

O **Firebase Authentication** gerencia todo o fluxo de autenticação, incluindo registro, login, recuperação de senha e persistência de sessão. As senhas são automaticamente hasheadas usando algoritmos seguros (bcrypt), e tokens JWT são gerenciados automaticamente.

---

## ⚠️ Complicações Enfrentadas

Durante o desenvolvimento do projeto ServicY, encontramos diversas complicações que demandaram soluções criativas e persistência. Uma das principais dificuldades foi a **integração entre diferentes versões e bibliotecas do Firebase**. O projeto utiliza simultaneamente o Firebase SDK padrão (versão 12.6.0) e os módulos nativos do React Native Firebase (versão 23.4.0), o que gerou conflitos de inicialização e problemas de compatibilidade. A inicialização do Firebase dentro do Expo Router causava erros de "Firebase App already initialized" e problemas com a ordem de carregamento dos módulos, especialmente quando tentávamos inicializar o Firebase em arquivos de configuração estáticos. Para resolver isso, foi necessário criar um `FirebaseProvider` complexo com lógica de retry, tratamento de erros robusto e inicialização assíncrona com delays progressivos, garantindo que o Firebase só fosse inicializado após o React Native estar completamente preparado.

Outra complicação significativa foi relacionada à **compatibilidade entre React 19.1.0 e outras bibliotecas do ecossistema**. O React 19 é uma versão muito recente e algumas bibliotecas ainda não estavam totalmente compatíveis, causando warnings e comportamentos inesperados. Isso foi particularmente problemático com o React Navigation e alguns módulos do Expo, que esperavam versões anteriores do React. Além disso, a integração entre **Expo Router** e **React Navigation** também apresentou desafios, especialmente na configuração de navegação por abas e deep linking, exigindo ajustes manuais na estrutura de rotas e configurações de plugins.

A **configuração do Firestore para React Native** também foi uma fonte de complicações. Diferentes métodos de inicialização (`initializeFirestore` vs `getFirestore`) apresentavam comportamentos distintos, e a configuração de long polling para conexões móveis instáveis exigiu múltiplas tentativas e implementação de fallbacks. A persistência de autenticação no React Native também se mostrou mais complexa do que inicialmente esperado, exigindo tratamento especial para garantir que os usuários permanecessem autenticados mesmo após fechar e reabrir o aplicativo.

Problemas de **versionamento e controle de versão Git** também ocorreram durante o desenvolvimento, foram necessários rollbacks e gerenciamento cuidadoso de branches para corrigir problemas introduzidos em commits anteriores. Isso sugere que algumas mudanças quebravam funcionalidades existentes, exigindo estratégias de backup e recuperação.

Por fim, a **build e deployment** com Expo também apresentou desafios, especialmente na configuração de módulos nativos customizados e na compatibilidade entre diferentes plataformas (iOS, Android e Web). A configuração do `expo-dev-client` e a necessidade de rebuilds para testar funcionalidades nativas adicionaram complexidade ao fluxo de desenvolvimento, exigindo uma compreensão mais profunda da arquitetura do Expo e suas limitações.

---

## 📝 Notas Finais

Este documento representa um registro completo das tecnologias utilizadas no projeto ServicY e das principais dificuldades enfrentadas durante seu desenvolvimento. As soluções implementadas, especialmente no `FirebaseProvider`, demonstram a necessidade de criar abstrações robustas quando lidando com bibliotecas complexas e múltiplas integrações em projetos React Native.

---

**Última atualização**: Baseado no estado atual do projeto  
**Versão do projeto**: 1.0.0
