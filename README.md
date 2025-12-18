# 🛠️ ServicY

**ServicY** é um aplicativo mobile desenvolvido em React Native com Expo que conecta usuários a prestadores de serviços locais. O projeto foi desenvolvido como Trabalho de Conclusão de Curso (TCC) de Engenharia da Computação e oferece uma plataforma intuitiva para encontrar e contratar serviços diversos.

## 📱 Sobre o Projeto

O ServicY é uma aplicação mobile que facilita a conexão entre pessoas que precisam de serviços e profissionais qualificados. Com uma interface moderna e intuitiva, o app permite que usuários encontrem prestadores de serviços próximos, visualizem perfis detalhados e façam solicitações de serviços de forma rápida e segura.

## ✨ Funcionalidades

### 🔐 Autenticação

- **Login** com email e senha
- **Registro** de novos usuários (clientes e profissionais)
- **Recuperação de senha**
- **Perfil de usuário** personalizável com edição de informações
- **Exclusão de perfil** (ação irreversível)

### 🏠 Tela Principal

- **Navegação por abas** intuitiva (Home e Explore)
- **Exploração** de serviços disponíveis
- **Busca** por categorias de serviços
- **Resultados** de busca organizados
- **Visualização** de profissionais populares
- **Notificações** de solicitações de contato

### 👤 Perfil e Histórico

- **Perfil do usuário** com informações pessoais editáveis
- **Histórico** de serviços contratados
- **Solicitações de contato** com prestadores
- **Gerenciamento** de dados pessoais e foto de perfil

### 🔍 Busca e Descoberta

- **Pesquisa** por serviços específicos
- **Filtros** por localização e categoria
- **Resultados** detalhados com perfis dos prestadores
- **Visualização** de avaliações e informações de contato

### 👨‍💼 Registro de Profissionais

- **Cadastro** de prestadores de serviços
- **Informações** detalhadas (especialidade, preço, disponibilidade)
- **Upload** de foto de perfil
- **Gerenciamento** de dados profissionais

## 🛠️ Tecnologias Utilizadas

### Frontend

- **React Native** 0.81.4
- **Expo** 54.0.13
- **TypeScript** ~5.9.2
- **Expo Router** ~6.0.11 (navegação baseada em arquivos)

### Backend e Banco de Dados

O ServicY utiliza o **Firebase** como Backend as a Service (BaaS), eliminando completamente a necessidade de um servidor próprio (não há servidor Node.js, Express, ou qualquer código de backend no projeto). Toda a lógica de backend é gerenciada pelo Firebase na nuvem, proporcionando escalabilidade automática e alta disponibilidade.

**Importante**: Este projeto é 100% frontend. Não existe código de servidor, APIs REST próprias, ou qualquer backend tradicional. Toda a comunicação é feita diretamente do app React Native para os serviços do Firebase.

#### 🔐 Firebase Authentication

Sistema de autenticação completo que gerencia:

- **Autenticação por Email/Senha**: Login e registro de usuários
- **Criptografia automática**: Senhas são hasheadas com algoritmos seguros (bcrypt)
- **Gerenciamento de sessão**: Tokens JWT automáticos
- **Recuperação de senha**: Sistema integrado de reset de senhas
- **Estado de autenticação em tempo real**: Listener que detecta mudanças no estado de login

**Funcionalidades implementadas:**

- `login(email, password)` - Autenticação de usuários existentes
- `register(email, password, displayName)` - Criação de novas contas
- `logout()` - Encerramento de sessão
- `onAuthStateChanged()` - Monitoramento do estado de autenticação

#### 🗄️ Cloud Firestore

Banco de dados NoSQL em tempo real que armazena:

- **Estrutura de documentos**: Dados organizados em coleções e documentos
- **Consultas em tempo real**: Atualizações automáticas quando dados mudam
- **Regras de segurança**: Controle de acesso baseado em autenticação
- **Escalabilidade automática**: Cresce conforme a demanda
- **Sincronização offline**: Funciona mesmo sem conexão (com cache local)

**Coleções do Firestore:**

1. **`usuarios/`** - Perfis de clientes

   - Armazena dados pessoais (nome, email, telefone, endereço)
   - Vinculado ao Firebase Auth através do `userId`
   - Apenas o próprio usuário pode editar seus dados

2. **`profissionais/`** - Perfis de prestadores de serviços

   - Informações profissionais (especialidade, categoria, preço)
   - Dados de contato e localização
   - Avaliações e disponibilidade
   - Acesso público para leitura

3. **`solicitacoes/`** - Solicitações de contato

   - Comunicação entre usuários e profissionais
   - Status: pendente, aceita, recusada, concluída
   - Histórico de interações

4. **`avaliacoes/`** - Sistema de avaliações

   - Notas (1-5 estrelas) e comentários
   - Vinculadas a profissionais e usuários
   - Cálculo automático de média de avaliações

5. **`categorias/`** - Categorias de serviços
   - Organização dos tipos de serviços
   - Ícones e descrições
   - Controle de ativação/desativação

#### 🔧 Hooks Customizados (`hooks/useFirebase.ts`)

A comunicação com o Firebase é abstraída através de hooks React customizados:

- **`useAuth()`** - Gerencia autenticação
  - Retorna: `user`, `login()`, `register()`, `logout()`, `isAuthenticated`
- **`useProfissionais()`** - Gerencia profissionais
  - Funções: `buscarProfissionais()`, `adicionarProfissional()`, `atualizarProfissional()`, `buscarCidadesDisponiveis()`
- **`useUsuarios()`** - Gerencia perfis de usuários
  - Funções: `criarPerfilUsuario()`, `buscarPerfilUsuario()`, `atualizarPerfilUsuario()`, `excluirPerfilUsuario()`
- **`useSolicitacoes()`** - Gerencia solicitações de contato
  - Funções: `criarSolicitacao()`, `buscarSolicitacoes()`, `atualizarStatusSolicitacao()`

#### 📊 Fluxo de Dados

```
App React Native
    ↓
Hooks Customizados (useFirebase.ts)
    ↓
FirebaseProvider (Context API)
    ↓
Firebase SDK 9.23.0
    ↓
Firebase Services (Auth + Firestore)
    ↓
Google Cloud Platform
```

#### 🔒 Segurança

- **Regras do Firestore**: Controle de acesso baseado em autenticação
- **Validação de dados**: Tanto no frontend quanto nas regras do Firestore
- **Tokens JWT**: Autenticação segura e stateless
- **HTTPS obrigatório**: Todas as comunicações são criptografadas

#### 📦 Tecnologias

- **Firebase SDK** 9.23.0
- **Firebase Authentication** (Email/Password)
- **Cloud Firestore** (NoSQL Database)

### UI/UX

- **React Navigation** (navegação entre telas)
- **Expo Linear Gradient** (gradientes visuais)
- **Expo Image** (otimização de imagens)
- **Expo Haptics** (feedback tátil)
- **React Native Reanimated** (animações)
- **Expo Blur** (efeitos de desfoque)

### Funcionalidades

- **Expo Image Picker** (seleção de imagens)
- **Expo Web Browser** (navegação web)
- **React Native WebView** (visualização web)
- **AsyncStorage** (armazenamento local)
- **React Native Gesture Handler** (gestos)
- **React Native Safe Area Context** (áreas seguras)

## 🚀 Como Executar o Projeto

### Pré-requisitos

- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **Expo Go** (app para testar no dispositivo)

### Instalação

1. **Clone o repositório:**

```bash
git clone https://github.com/igaooo/TCC-ServicY.git
cd TCC-ServicY
```

2. **Instale as dependências:**

```bash
npm install
```

3. **Execute o projeto:**

```bash
# Modo desenvolvimento
npm start

# Para web
npm run start:web

# Para Android
npm run android

# Para iOS
npm run ios
```

### Scripts Disponíveis

```bash
npm start              # Inicia o servidor de desenvolvimento
npm run start:dev      # Inicia com cliente de desenvolvimento
npm run start:web      # Executa no navegador web
npm run android        # Executa no Android
npm run ios            # Executa no iOS
npm run lint           # Executa o linter
npm run reset-project  # Reseta o projeto para configuração inicial
```

### Configuração do Firebase

Antes de executar o projeto, é necessário configurar o Firebase:

1. **Crie um projeto no Firebase Console**
2. **Configure Authentication** (Email/Password)
3. **Configure Firestore Database**
4. **Copie as credenciais** para `config/environment.ts`

Para mais detalhes, consulte o arquivo [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

## 📱 Plataformas Suportadas

- **iOS** (iPhone e iPad)
- **Android** (smartphones e tablets)
- **Web** (navegadores modernos)

## 🏗️ Estrutura do Projeto

```
ServicY/
├── app/                              # Telas da aplicação
│   ├── (tabs)/                      # Navegação por abas
│   │   ├── index.tsx                # Tela inicial (Home)
│   │   └── explore.tsx              # Tela de exploração
│   ├── SplashScreen.tsx             # Tela de splash
│   ├── WelcomeScreen.tsx            # Tela de boas-vindas
│   ├── LoginScreen.tsx              # Tela de login
│   ├── RegisterScreen.tsx           # Tela de registro de usuários
│   ├── ProfessionalRegistrationScreen.tsx  # Registro de profissionais
│   ├── HomeScreen.tsx               # Tela principal
│   ├── ProfileScreen.tsx            # Tela de perfil do usuário
│   ├── HistoryScreen.tsx            # Histórico de serviços
│   ├── SearchResultsScreen.tsx      # Resultados de busca
│   ├── DashboardScreen.tsx          # Dashboard para profissionais
│   ├── ContactRequestScreen.tsx     # Solicitações de contato
│   ├── ServicesScreen.tsx           # Tela de serviços
│   ├── ForgotPasswordModal.tsx      # Recuperação de senha
│   ├── SeedDataScreen.tsx           # Tela de seed de dados (dev)
│   └── _layout.tsx                  # Layout raiz
├── assets/                           # Recursos estáticos
│   ├── images/                      # Imagens do app
│   ├── fonts/                       # Fontes personalizadas
│   └── Logo.png                     # Logo do ServicY
├── components/                       # Componentes reutilizáveis
│   ├── ui/                         # Componentes de UI
│   └── ...
├── config/                          # Configurações
│   ├── firebase.ts                  # Configuração do Firebase
│   ├── firebase-init.ts             # Inicialização do Firebase
│   ├── FirebaseProvider.tsx         # Provider do Firebase
│   ├── environment.ts               # Variáveis de ambiente
│   └── environment.example.ts       # Exemplo de configuração
├── constants/                       # Constantes da aplicação
│   └── Colors.ts                    # Cores do tema
├── hooks/                          # Hooks customizados
│   ├── useFirebase.ts              # Hooks do Firebase (auth, db)
│   ├── useColorScheme.ts           # Hook de tema
│   └── useThemeColor.ts            # Hook de cores
├── types/                          # Definições de tipos TypeScript
│   └── firebase.ts                 # Tipos do Firebase
├── scripts/                        # Scripts utilitários
│   ├── reset-project.js            # Reset do projeto
│   └── setup-firebase.js           # Setup do Firebase
├── FIREBASE_SETUP.md               # Guia de configuração do Firebase
└── package.json                    # Configurações do projeto
```

## 🗄️ Estrutura do Banco de Dados (Firestore)

O projeto utiliza o Cloud Firestore com as seguintes coleções e suas estruturas:

### 📋 Coleção: `usuarios/`

Armazena os perfis dos clientes (usuários finais) do aplicativo.

```typescript
{
  id: string;                    // ID do documento (mesmo que userId)
  userId: string;                 // ID do Firebase Authentication
  nome: string;
  email: string;
  tipoPessoa?: 'fisico' | 'juridico';
  cpf?: string;                   // Se tipoPessoa === 'fisico'
  cnpj?: string;                  // Se tipoPessoa === 'juridico'
  telefone?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  fotoPerfil?: string;            // URL da imagem
  criadoEm: Timestamp;
  atualizadoEm: Timestamp;
}
```

**Regras de acesso**: Apenas o próprio usuário pode ler/escrever seus dados.

### 👨‍💼 Coleção: `profissionais/`

Armazena os perfis dos prestadores de serviços.

```typescript
{
  id: string;
  nome: string;
  especialidade: string;          // Ex: "Eletricista Residencial"
  categoria: string;              // Ex: "Eletricista"
  imagem?: string;                // URL da foto
  avaliacao: number;              // Média de 0 a 5
  numeroAvaliacoes: number;       // Quantidade de avaliações
  descricao?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  precoHora?: number;             // Preço por hora de trabalho
  disponivel: boolean;           // Status de disponibilidade
  criadoEm: Timestamp;
  atualizadoEm: Timestamp;
}
```

**Regras de acesso**: Leitura pública, escrita apenas para usuários autenticados.

### 📨 Coleção: `solicitacoes/`

Gerencia as solicitações de contato entre usuários e profissionais.

```typescript
{
  id: string;
  usuarioId: string; // ID do usuário que solicitou
  profissionalId: string; // ID do profissional solicitado
  nomeUsuario: string;
  telefoneUsuario: string;
  emailUsuario: string;
  mensagem: string; // Mensagem do usuário
  status: "pendente" | "aceita" | "recusada" | "concluida";
  criadoEm: Timestamp;
  atualizadoEm: Timestamp;
}
```

**Regras de acesso**: Apenas usuários autenticados podem criar e gerenciar solicitações.

### ⭐ Coleção: `avaliacoes/`

Sistema de avaliações e comentários sobre profissionais.

```typescript
{
  id: string;
  profissionalId: string;         // Profissional avaliado
  usuarioId: string;              // Usuário que avaliou
  nota: number;                   // 1 a 5 estrelas
  comentario?: string;            // Comentário opcional
  criadoEm: Timestamp;
}
```

**Regras de acesso**: Leitura pública, escrita apenas para usuários autenticados.

### 📂 Coleção: `categorias/`

Categorias de serviços disponíveis na plataforma.

```typescript
{
  id: string;
  nome: string;                   // Ex: "Eletricista"
  icone: string;                 // Nome do ícone
  descricao?: string;
  ativa: boolean;                 // Se a categoria está ativa
}
```

**Regras de acesso**: Leitura pública, escrita apenas para administradores.

### 🔍 Operações Disponíveis

#### Usuários

- ✅ Criar perfil (`criarPerfilUsuario`)
- ✅ Buscar perfil (`buscarPerfilUsuario`)
- ✅ Atualizar perfil (`atualizarPerfilUsuario`)
- ✅ Excluir perfil (`excluirPerfilUsuario`)

#### Profissionais

- ✅ Buscar profissionais (`buscarProfissionais`) - com filtros por categoria
- ✅ Adicionar profissional (`adicionarProfissional`)
- ✅ Atualizar profissional (`atualizarProfissional`)
- ✅ Buscar cidades disponíveis (`buscarCidadesDisponiveis`)

#### Solicitações

- ✅ Criar solicitação (`criarSolicitacao`)
- ✅ Buscar solicitações (`buscarSolicitacoes`) - por usuário ou profissional
- ✅ Atualizar status (`atualizarStatusSolicitacao`)

### 📚 Documentação Adicional

Para mais detalhes sobre configuração, regras de segurança e exemplos de uso, consulte [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

## 🎨 Design e Interface

O ServicY possui uma interface moderna e intuitiva com:

- **Gradientes suaves** para uma aparência elegante
- **Navegação por abas** para fácil acesso às funcionalidades
- **Feedback tátil** para melhor experiência do usuário
- **Imagens otimizadas** para performance
- **Design responsivo** para diferentes tamanhos de tela
- **Animações fluidas** com React Native Reanimated
- **Tema claro/escuro** (suporte a modo escuro)

## 🔒 Segurança

- **Autenticação segura** com Firebase Authentication
- **Senhas criptografadas** automaticamente pelo Firebase
- **Regras de segurança** no Firestore para proteção de dados
- **Validação de dados** no frontend e backend

## 📄 Licença

Este projeto foi desenvolvido como Trabalho de Conclusão de Curso (TCC) e está sob licença privada.

## 👨‍💻 Desenvolvedor

**Igor Carvalho**

- Email: igor.carvalho@aluno.ifsp.edu.br
- GitHub: [@igaooo](https://github.com/igaooo)

## 📚 Instituição

**Instituto Federal de São Paulo (IFSP)**

- Curso: Tecnologia em Sistemas para Internet
- Trabalho de Conclusão de Curso (TCC)

---

_Desenvolvido com ❤️ para conectar pessoas e serviços_
