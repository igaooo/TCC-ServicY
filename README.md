# 🛠️ ServicY

**ServicY** é um aplicativo mobile desenvolvido em React Native com Expo que conecta usuários a prestadores de serviços locais. O projeto foi desenvolvido como Trabalho de Conclusão de Curso (TCC) e oferece uma plataforma intuitiva para encontrar e contratar serviços diversos.

## 📱 Sobre o Projeto

O ServicY é uma aplicação mobile que facilita a conexão entre pessoas que precisam de serviços e profissionais qualificados. Com uma interface moderna e intuitiva, o app permite que usuários encontrem prestadores de serviços próximos, visualizem perfis detalhados e façam solicitações de serviços de forma rápida e segura.

## ✨ Funcionalidades

### 🔐 Autenticação

- **Login** com email e senha
- **Registro** de novos usuários
- **Recuperação de senha**
- **Perfil de usuário** personalizável

### 🏠 Tela Principal

- **Navegação por abas** intuitiva
- **Exploração** de serviços disponíveis
- **Busca** por categorias de serviços
- **Resultados** de busca organizados

### 👤 Perfil e Histórico

- **Perfil do usuário** com informações pessoais
- **Histórico** de serviços contratados
- **Solicitações de contato** com prestadores

### 🔍 Busca e Descoberta

- **Pesquisa** por serviços específicos
- **Filtros** por localização e categoria
- **Resultados** detalhados com perfis dos prestadores

## 🛠️ Tecnologias Utilizadas

### Frontend

- **React Native** 0.79.4
- **Expo** ~53.0.12
- **TypeScript** ~5.8.3
- **Expo Router** ~5.1.0 (navegação)

### UI/UX

- **React Navigation** (navegação entre telas)
- **Expo Linear Gradient** (gradientes visuais)
- **Expo Image** (otimização de imagens)
- **Expo Haptics** (feedback tátil)
- **React Native Reanimated** (animações)

### Funcionalidades

- **Expo Image Picker** (seleção de imagens)
- **Expo Web Browser** (navegação web)
- **React Native WebView** (visualização web)
- **Expo Blur** (efeitos de desfoque)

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
npm start          # Inicia o servidor de desenvolvimento
npm run start:dev  # Inicia com cliente de desenvolvimento
npm run start:web  # Executa no navegador web
npm run android    # Executa no Android
npm run ios        # Executa no iOS
npm run lint       # Executa o linter
```

## 📱 Plataformas Suportadas

- **iOS** (iPhone e iPad)
- **Android** (smartphones e tablets)
- **Web** (navegadores modernos)

## 🏗️ Estrutura do Projeto

```
ServicY/
├── app/                    # Telas da aplicação
│   ├── (tabs)/            # Navegação por abas
│   ├── SplashScreen.tsx   # Tela de splash
│   ├── WelcomeScreen.tsx  # Tela de boas-vindas
│   ├── LoginScreen.tsx    # Tela de login
│   ├── RegisterScreen.tsx # Tela de registro
│   ├── HomeScreen.tsx     # Tela principal
│   ├── ProfileScreen.tsx  # Tela de perfil
│   └── ...
├── assets/                # Recursos estáticos
│   ├── images/           # Imagens do app
│   ├── fonts/            # Fontes personalizadas
│   └── Logo.png          # Logo do ServicY
├── components/           # Componentes reutilizáveis
├── constants/            # Constantes da aplicação
├── hooks/               # Hooks customizados
└── package.json         # Configurações do projeto
```

## 🎨 Design e Interface

O ServicY possui uma interface moderna e intuitiva com:

- **Gradientes suaves** para uma aparência elegante
- **Navegação por abas** para fácil acesso às funcionalidades
- **Feedback tátil** para melhor experiência do usuário
- **Imagens otimizadas** para performance
- **Design responsivo** para diferentes tamanhos de tela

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
