# 🚨 SOLUÇÃO PARA ERRO DE API KEY DO FIREBASE

## Problema Identificado

O erro "Firebase: Error (auth/api-key-not-valid)" indica que a API key do Firebase está inválida ou o projeto não existe.

## Soluções Possíveis

### 1. **Criar um Novo Projeto Firebase** (Recomendado)

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Nome do projeto: `servicy-app` (ou outro nome de sua escolha)
4. Continue com as configurações padrão
5. **IMPORTANTE**: Desabilite o Google Analytics para desenvolvimento

### 2. **Configurar Authentication**

1. No Firebase Console, vá para "Authentication"
2. Clique em "Começar"
3. Vá para "Sign-in method"
4. Habilite "Email/Password"
5. Salve as configurações

### 3. **Configurar Firestore Database**

1. Vá para "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Iniciar no modo de teste"
4. Escolha uma localização (ex: us-central1)

### 4. **Obter as Credenciais**

1. Vá para "Configurações do projeto" (ícone de engrenagem)
2. Role para baixo até "Seus aplicativos"
3. Clique em "Adicionar aplicativo" e escolha o ícone da Web (</>)
4. Nome do app: "servicy-web"
5. **NÃO** marque "Também configure o Firebase Hosting"
6. Clique em "Registrar app"
7. **COPIE** as configurações do Firebase

### 5. **Atualizar o Arquivo de Configuração**

Substitua o conteúdo do arquivo `config/environment.ts` com suas credenciais reais:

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

### 6. **Configurar Regras de Segurança do Firestore**

No Firebase Console, vá para "Firestore Database" > "Regras" e cole:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Temporário para desenvolvimento
    }
  }
}
```

## ⚠️ IMPORTANTE

- **NUNCA** commite credenciais reais para o Git
- Adicione `config/environment.ts` ao `.gitignore`
- Use apenas o arquivo `environment.example.ts` como template

## 🧪 Testando a Configuração

Após configurar:

1. Reinicie o Expo Go
2. Limpe o cache: `npx expo start --clear`
3. Teste o registro novamente

## 📞 Se o Problema Persistir

1. Verifique se o projeto Firebase está ativo
2. Confirme se a API key está correta
3. Teste em outro dispositivo
4. Verifique a conexão com a internet
