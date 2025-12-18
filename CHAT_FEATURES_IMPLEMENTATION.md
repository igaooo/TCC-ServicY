# Implementação de Funcionalidades Avançadas do Chat

Este documento descreve as funcionalidades implementadas e como configurar/expandir cada uma.

## ✅ Funcionalidades Implementadas

### 1. Busca nas Conversas ✅
- **Arquivo**: `app/ChatSearchScreen.tsx`
- **Status**: Completo
- **Funcionalidade**: Permite buscar mensagens em todas as conversas do usuário
- **Como usar**: Acesse pelo botão de busca na tela de lista de conversas

### 2. Indicador de "Digitando..." 🔄
- **Status**: Parcialmente implementado
- **Hook**: `atualizarStatusDigitando` em `hooks/useFirebase.ts`
- **Próximos passos**:
  - Adicionar listener na conversa para detectar quando outro usuário está digitando
  - Atualizar UI do ChatScreen para mostrar indicador
  - Implementar debounce para evitar atualizações excessivas

### 3. Envio de Imagens/Arquivos 🔄
- **Status**: Estrutura criada
- **Hook**: `enviarMensagem` suporta tipos `imagem`, `audio`, `arquivo`
- **Utils**: `utils/uploadUtils.ts` criado
- **Próximos passos**:
  - Adicionar botões de anexo no ChatScreen
  - Implementar seleção de imagem/arquivo
  - Fazer upload para Firebase Storage
  - Exibir imagens/arquivos nas mensagens

### 4. Mensagens de Voz 🔄
- **Status**: Estrutura criada
- **Dependências**: `expo-av` adicionado ao package.json
- **Próximos passos**:
  - Implementar gravação de áudio
  - Adicionar botão de gravação no ChatScreen
  - Fazer upload do áudio
  - Exibir player de áudio nas mensagens

### 5. Notificações Push ⏳
- **Status**: Estrutura básica criada
- **Dependências**: `expo-notifications` adicionado ao package.json
- **Hook**: `useNotificacoes.ts` existe mas usa Alert local
- **Próximos passos**:
  - Configurar expo-notifications
  - Configurar Firebase Cloud Messaging (FCM)
  - Registrar tokens de dispositivo
  - Enviar notificações push quando nova mensagem chegar

## 📋 Instruções de Configuração

### Notificações Push com expo-notifications

1. **Instalar dependências**:
```bash
npx expo install expo-notifications
```

2. **Configurar app.json**:
```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#D97904"
        }
      ]
    ]
  }
}
```

3. **Solicitar permissões** (adicionar em `hooks/useNotificacoes.ts`):
```typescript
import * as Notifications from 'expo-notifications';

const solicitarPermissoes = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
};
```

4. **Registrar token** (salvar no Firestore):
```typescript
const token = await Notifications.getExpoPushTokenAsync();
// Salvar token no perfil do usuário no Firestore
```

### Firebase Storage para Uploads

1. **Habilitar Firebase Storage** no console do Firebase
2. **Configurar regras de segurança**:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /mensagens/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. **Implementar upload** em `utils/uploadUtils.ts`:
```typescript
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const fazerUploadArquivo = async (uri: string, tipo: string, userId: string) => {
  const storage = getStorage();
  const response = await fetch(uri);
  const blob = await response.blob();
  const storageRef = ref(storage, `mensagens/${userId}/${Date.now()}`);
  await uploadBytes(storageRef, blob);
  return await getDownloadURL(storageRef);
};
```

## 🚀 Próximos Passos Recomendados

1. **Completar indicador de "digitando..."**:
   - Adicionar listener na conversa
   - Mostrar indicador na UI
   - Implementar debounce

2. **Implementar upload de imagens**:
   - Adicionar botão de câmera/galeria
   - Fazer upload para Storage
   - Exibir preview antes de enviar

3. **Implementar mensagens de voz**:
   - Adicionar botão de gravação
   - Gravar áudio com expo-av
   - Fazer upload e exibir player

4. **Configurar notificações push**:
   - Seguir instruções acima
   - Testar em dispositivo físico
   - Configurar FCM para produção

## 📝 Notas

- Todas as funcionalidades têm a estrutura básica criada
- Os hooks estão preparados para suportar os novos tipos de mensagem
- As telas precisam ser atualizadas para incluir os novos controles
- Firebase Storage precisa ser configurado para uploads reais

