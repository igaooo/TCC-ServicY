# Configuração do Firebase - ServicY

Este guia te ajudará a configurar o Firebase no seu projeto ServicY do zero.

## 📋 Pré-requisitos

- Conta no Google (para acessar o Firebase Console)
- Node.js instalado
- Projeto React Native/Expo configurado

## 🚀 Passo a Passo

### 1. Criar Projeto no Firebase Console

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Digite o nome do projeto (ex: "servicy-app")
4. Aceite os termos e continue
5. Desabilite o Google Analytics (opcional)
6. Clique em "Criar projeto"

### 2. Configurar Authentication

1. No Firebase Console, vá para "Authentication"
2. Clique em "Começar"
3. Vá para a aba "Sign-in method"
4. Habilite "Email/Password"
5. Salve as configurações

### 3. Configurar Firestore Database

1. No Firebase Console, vá para "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Iniciar no modo de teste" (para desenvolvimento)
4. Escolha uma localização (ex: us-central1)
5. Clique em "Concluído"

### 4. Configurar o App

1. No Firebase Console, vá para "Configurações do projeto" (ícone de engrenagem)
2. Role para baixo até "Seus aplicativos"
3. Clique em "Adicionar aplicativo" e escolha o ícone da Web (</>)
4. Digite um nome para o app (ex: "servicy-web")
5. **NÃO** marque "Também configure o Firebase Hosting"
6. Clique em "Registrar app"
7. Copie as configurações do Firebase (apiKey, authDomain, etc.)

### 5. Configurar as Credenciais no Projeto

1. Copie o arquivo `config/environment.example.ts` para `config/environment.ts`
2. Substitua as configurações pelas suas credenciais do Firebase:

```typescript
export const FIREBASE_CONFIG = {
  apiKey: "SUA_API_KEY_AQUI",
  authDomain: "seu-projeto-id.firebaseapp.com",
  projectId: "seu-projeto-id",
  storageBucket: "seu-projeto-id.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef",
};
```

### 6. Estrutura do Banco de Dados

O Firestore será organizado com as seguintes coleções:

```
servicy-app/
├── profissionais/
│   ├── {profissionalId}/
│   │   ├── nome: string
│   │   ├── especialidade: string
│   │   ├── categoria: string
│   │   ├── avaliacao: number
│   │   ├── imagem: string
│   │   ├── telefone: string
│   │   ├── email: string
│   │   ├── endereco: string
│   │   ├── cidade: string
│   │   ├── estado: string
│   │   ├── precoHora: number
│   │   ├── disponivel: boolean
│   │   ├── criadoEm: timestamp
│   │   └── atualizadoEm: timestamp
│
├── usuarios/
│   ├── {usuarioId}/
│   │   ├── userId: string (Firebase Auth ID)
│   │   ├── nome: string
│   │   ├── email: string
│   │   ├── telefone: string
│   │   ├── endereco: string
│   │   ├── cidade: string
│   │   ├── estado: string
│   │   ├── fotoPerfil: string
│   │   ├── criadoEm: timestamp
│   │   └── atualizadoEm: timestamp
│
├── solicitacoes/
│   ├── {solicitacaoId}/
│   │   ├── usuarioId: string
│   │   ├── profissionalId: string
│   │   ├── nomeUsuario: string
│   │   ├── telefoneUsuario: string
│   │   ├── emailUsuario: string
│   │   ├── mensagem: string
│   │   ├── status: string
│   │   ├── criadoEm: timestamp
│   │   └── atualizadoEm: timestamp
│
├── avaliacoes/
│   ├── {avaliacaoId}/
│   │   ├── profissionalId: string
│   │   ├── usuarioId: string
│   │   ├── nota: number
│   │   ├── comentario: string
│   │   └── criadoEm: timestamp
│
└── categorias/
    ├── {categoriaId}/
    │   ├── nome: string
    │   ├── icone: string
    │   ├── descricao: string
    │   └── ativa: boolean
```

### 7. Regras de Segurança do Firestore

⚠️ **IMPORTANTE**: Configure as regras de segurança no Firebase Console para permitir a criação de perfis!

**Passo a passo:**

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Selecione seu projeto (`servicy-app`)
3. Vá para **Firestore Database** → Aba **Regras**
4. Copie o conteúdo do arquivo `firestore.rules` do projeto
5. Cole no editor de regras do Firebase Console
6. Clique em **Publicar**

**Arquivo de regras**: O arquivo `firestore.rules` na raiz do projeto contém as regras corretas.

**O que foi corrigido:**

- A regra antiga tentava acessar `resource.data.userId` ao criar um documento novo (que não existe ainda)
- A nova regra permite criar o perfil se o `usuarioId` (ID do documento) corresponde ao `request.auth.uid` (ID do usuário autenticado)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function para verificar se o usuário está autenticado
    function isAuthenticated() {
      return request.auth != null;
    }

    // Helper function para verificar se é o próprio usuário
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // Usuários podem ler/escrever apenas seus próprios dados
    match /usuarios/{usuarioId} {
      // Permite criar se o ID do documento corresponde ao UID do usuário autenticado
      allow create: if isAuthenticated() && request.auth.uid == usuarioId;

      // Permite ler se é o próprio usuário
      allow read: if isOwner(usuarioId);

      // Permite atualizar se é o próprio usuário
      allow update: if isOwner(usuarioId);

      // Permite deletar se é o próprio usuário
      allow delete: if isOwner(usuarioId);
    }

    // Profissionais são públicos para leitura
    match /profissionais/{profissionalId} {
      allow read: if true;
      allow create, update, delete: if isAuthenticated();
    }

    // Solicitações podem ser criadas por usuários autenticados
    match /solicitacoes/{solicitacaoId} {
      allow read: if isAuthenticated() && (
        request.auth.uid == resource.data.usuarioId ||
        request.auth.uid == resource.data.profissionalId
      );
      allow create: if isAuthenticated() && request.resource.data.usuarioId == request.auth.uid;
      allow update: if isAuthenticated() && (
        request.auth.uid == resource.data.usuarioId ||
        request.auth.uid == resource.data.profissionalId
      );
    }

    // Avaliações são públicas para leitura
    match /avaliacoes/{avaliacaoId} {
      allow read: if true;
      allow create: if isAuthenticated() && request.resource.data.usuarioId == request.auth.uid;
      allow update, delete: if isAuthenticated() && request.auth.uid == resource.data.usuarioId;
    }

    // Categorias são públicas para leitura
    match /categorias/{categoriaId} {
      allow read: if true;
      allow write: if isAuthenticated();
    }
  }
}
```

### 8. Como Usar os Hooks

```typescript
import { useAuth, useProfissionais, useUsuarios } from "../hooks/useFirebase";

// Hook de autenticação
const { user, login, register, logout, isAuthenticated } = useAuth();

// Hook de profissionais
const { profissionais, buscarProfissionais, adicionarProfissional } =
  useProfissionais();

// Hook de usuários
const { criarPerfilUsuario, buscarPerfilUsuario } = useUsuarios();
```

### 9. Exemplos de Uso

#### Login de Usuário

```typescript
const handleLogin = async () => {
  const resultado = await login(email, senha);
  if (resultado.success) {
    // Usuário logado com sucesso
    router.replace("/(tabs)");
  } else {
    Alert.alert("Erro", resultado.error);
  }
};
```

#### Buscar Profissionais

```typescript
const carregarProfissionais = async () => {
  const resultado = await buscarProfissionais("eletricista", 10);
  if (resultado.success) {
    setProfissionais(resultado.data);
  }
};
```

#### Criar Solicitação de Contato

```typescript
const criarSolicitacao = async () => {
  const dados = {
    usuarioId: user.uid,
    profissionalId: profissional.id,
    nomeUsuario: user.displayName,
    telefoneUsuario: telefone,
    emailUsuario: user.email,
    mensagem: mensagem,
  };

  const resultado = await criarSolicitacao(dados);
  if (resultado.success) {
    Alert.alert("Sucesso", "Solicitação enviada!");
  }
};
```

## 🔧 Comandos Úteis

```bash
# Instalar dependências
npm install

# Executar o projeto
npm start

# Verificar erros de linting
npm run lint
```

## 📱 Testando a Configuração

1. Execute o projeto: `npm start`
2. Teste o login/registro
3. Verifique se os dados aparecem no Firebase Console
4. Teste as operações CRUD

## 🚨 Problemas Comuns

### Erro: "Firebase: No Firebase App '[DEFAULT]' has been created"

- Verifique se o arquivo `config/firebase.ts` está sendo importado corretamente
- Certifique-se de que as credenciais estão corretas

### Erro: "Firebase: Error (auth/invalid-api-key)"

- Verifique se a API Key está correta no arquivo `config/environment.ts`
- Certifique-se de que copiou as credenciais do projeto correto

### Erro: "Firebase: Error (auth/network-request-failed)"

- Verifique sua conexão com a internet
- Certifique-se de que o projeto Firebase está ativo

## 📚 Recursos Adicionais

- [Documentação do Firebase](https://firebase.google.com/docs)
- [Firebase Auth para React Native](https://firebase.google.com/docs/auth/react-native)
- [Firestore para React Native](https://firebase.google.com/docs/firestore/quickstart)

## ✅ Checklist de Configuração

- [ ] Projeto criado no Firebase Console
- [ ] Authentication configurado
- [ ] Firestore Database criado
- [ ] Credenciais configuradas no projeto
- [ ] Regras de segurança definidas
- [ ] Hooks testados
- [ ] Integração com telas funcionando

---

**Próximos passos:** Após configurar o Firebase, você pode começar a integrar com as telas existentes do seu app!
