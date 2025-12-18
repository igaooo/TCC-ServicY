# 📱 Guia Completo: Publicar ServicY na Google Play Store

Este guia explica passo a passo como publicar o aplicativo ServicY na Google Play Store.

## 📋 Pré-requisitos

1. ✅ Conta Google (Gmail)
2. ✅ Cartão de crédito (para taxa única de $25 USD)
3. ✅ App configurado e funcionando
4. ✅ Conta EAS (Expo Application Services) - gratuita
5. ✅ Assets do app prontos (ícone, splash screen, etc.)

---

## 🚀 Passo 1: Preparar Configurações do App

### 1.1 Verificar app.json

Seu `app.json` já está configurado. Verifique se está completo:

```json
{
  "expo": {
    "name": "ServicY",
    "slug": "ServicY",
    "version": "1.0.0",  // Incremente para cada release (1.0.1, 1.0.2, etc)
    "android": {
      "package": "com.servicy.app",  // ADICIONE ISTO - deve ser único
      "versionCode": 1,  // ADICIONE ISTO - número inteiro incremental
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#D97904"  // Mude para cor do seu tema
      },
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "POST_NOTIFICATIONS"
      ]
    }
  }
}
```

### 1.2 Atualizar app.json

Adicione as configurações necessárias:

```bash
# Edite app.json e adicione:
- android.package (ex: "com.servicy.app")
- android.versionCode (comece com 1)
- Permissões necessárias
```

---

## 🔧 Passo 2: Configurar EAS Build

### 2.1 Instalar EAS CLI (se ainda não tiver)

```bash
npm install -g eas-cli
```

### 2.2 Fazer login no EAS

```bash
eas login
```

### 2.3 Configurar projeto EAS

```bash
eas build:configure
```

### 2.4 Verificar/Atualizar eas.json

Crie ou atualize o arquivo `eas.json` na raiz do projeto:

```json
{
  "cli": {
    "version": ">= 5.9.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle",  // Formato necessário para Play Store
        "gradleCommand": ":app:bundleRelease"
      },
      "env": {
        "EXPO_PUBLIC_ENV": "production"
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./path/to/api-key.json",  // Você obterá isso depois
        "track": "internal"  // ou "alpha", "beta", "production"
      }
    }
  }
}
```

---

## 🎨 Passo 3: Preparar Assets para Play Store

Você precisará dos seguintes assets:

### 3.1 Ícone do App
- **Tamanho:** 512x512 px
- **Formato:** PNG
- **Arquivo:** `./assets/images/icon.png`

### 3.2 Ícone Adaptativo (Android)
- **Tamanho:** 1024x1024 px (foreground)
- **Formato:** PNG com transparência
- **Arquivo:** `./assets/images/adaptive-icon.png`

### 3.3 Screenshots (Obrigatórios)
- **Tamanho mínimo:** 320px altura, mínimo 240px largura
- **Tamanho máximo:** 3840px altura, 3840px largura
- **Recomendado:** 1080 x 1920 px (retrato) ou 1920 x 1080 px (paisagem)
- **Quantidade mínima:** 2 screenshots
- **Recomendado:** 4-8 screenshots mostrando funcionalidades principais
- **Formato:** PNG ou JPEG (24 bits)

### 3.4 Ícone de Feature Graphic
- **Tamanho:** 1024 x 500 px
- **Formato:** PNG ou JPEG (24 bits)
- **Uso:** Banner principal na página da Play Store

### 3.5 Descrição do App
Prepare textos em português:
- **Título:** Máximo 50 caracteres
- **Descrição curta:** Máximo 80 caracteres
- **Descrição completa:** Máximo 4000 caracteres
- **Novidades:** Máximo 500 caracteres (para updates)

---

## 💳 Passo 4: Criar Conta Google Play Developer

### 4.1 Acessar Play Console

1. Acesse: https://play.google.com/console
2. Faça login com sua conta Google
3. Aceite os termos de serviço

### 4.2 Pagar Taxa de Registro

- **Custo:** $25 USD (taxa única, válida para sempre)
- **Forma de pagamento:** Cartão de crédito
- **Processamento:** Imediato

### 4.3 Preencher Perfil do Desenvolvedor

- Nome do desenvolvedor
- Email de contato
- Site (opcional)
- Telefone

---

## 📦 Passo 5: Gerar Build de Produção (AAB)

### 5.1 Build para Android

```bash
# Build de produção (gera .aab)
eas build --platform android --profile production
```

**Tempo estimado:** 15-30 minutos

### 5.2 Baixar o AAB

Após o build completar:
1. Acesse: https://expo.dev/accounts/[seu-usuario]/projects/servicy-app/builds
2. Baixe o arquivo `.aab` gerado
3. Guarde-o em local seguro

**Formato do arquivo:** `ServicY-1.0.0-1234567890.aab`

---

## 📤 Passo 6: Criar App na Play Console

### 6.1 Criar Novo App

1. Na Play Console, clique em "Criar app"
2. Preencha:
   - **Nome do app:** ServicY
   - **Idioma padrão:** Português (Brasil)
   - **Tipo de app:** App
   - **Gratuito ou pago:** Gratuito (ou pago, se desejar)
3. Aceite os termos e clique em "Criar app"

### 6.2 Configurar Store Listing

No menu lateral, vá em **Crescer > Presença na loja > Store listing principal**

Preencha:

1. **Nome do app:** ServicY (máx. 50 caracteres)
2. **Descrição curta:** 
   ```
   Encontre profissionais qualificados para serviços em sua região
   ```
   (máx. 80 caracteres)

3. **Descrição completa:**
   ```
   ServicY é a plataforma ideal para conectar clientes a profissionais 
   de qualidade em diversas áreas de serviço.

   ✨ Funcionalidades:
   • Busque profissionais por categoria e localização
   • Veja avaliações e perfis detalhados
   • Contrate serviços diretamente pelo app
   • Chat em tempo real com profissionais
   • Sistema de agendamento de serviços
   • Avalie e recomende profissionais

   🔒 Segurança e Confiança:
   • Sistema de denúncias e moderação
   • Perfis verificados
   • Avaliações autênticas de clientes reais

   📱 Fácil e Intuitivo:
   • Interface moderna e responsiva
   • Notificações em tempo real
   • Histórico de serviços
   • Favoritos para profissionais preferidos

   Baixe agora e encontre o profissional ideal para o seu projeto!
   ```

4. **App icon:** Faça upload do ícone 512x512
5. **Feature graphic:** Faça upload do banner 1024x500
6. **Screenshots:** Faça upload de pelo menos 2 screenshots
7. **Categoria:** Selecione uma categoria (ex: "Produtividade" ou "Estilo de vida")
8. **Classificação de conteúdo:** Preencha o questionário
9. **Contato do desenvolvedor:** Email e site (se houver)
10. **Privacidade:** Link para política de privacidade (obrigatório se coletar dados)

### 6.3 Configurar Política de Privacidade

**Obrigatório se o app coletar dados dos usuários.**

Você precisa criar uma política de privacidade e hospedá-la online. Inclua:
- Quais dados são coletados
- Como são usados
- Com quem são compartilhados
- Direitos do usuário

**Opções gratuitas:**
- GitHub Pages
- Netlify
- Google Sites

---

## 🔐 Passo 7: Configurar Permissões e Conteúdo

### 7.1 Declaração de Permissões

Na Play Console:
1. Vá em **Políticas > Declaração de permissões**
2. Declare todas as permissões que seu app usa:
   - Câmera (fotos de perfil)
   - Localização (busca por região)
   - Armazenamento (upload de arquivos)
   - Notificações (lembretes)

### 7.2 Classificação de Conteúdo

1. Vá em **Crescer > Classificação de conteúdo**
2. Responda ao questionário sobre:
   - Dados coletados
   - Funcionalidades do app
   - Público-alvo

---

## ⬆️ Passo 8: Fazer Upload do AAB

### 8.1 Ir para Versões de Produção

1. No menu lateral: **Lançamento > Produção**
2. Clique em **Criar nova versão**

### 8.2 Fazer Upload

1. Clique em **Fazer upload de um novo pacote de aplicativo**
2. Selecione o arquivo `.aab` que você baixou do EAS
3. Aguarde o upload completar

### 8.3 Preencher Notas de Versão

Descreva as mudanças desta versão (exemplo):
```
Versão inicial do ServicY!

✨ Funcionalidades:
- Busca de profissionais
- Sistema de chat
- Agendamento de serviços
- Avaliações e reviews
- Favoritos
- Notificações em tempo real
```

---

## ✅ Passo 9: Revisar e Publicar

### 9.1 Revisar Informações

Antes de publicar, verifique:

- ✅ Store listing completo
- ✅ Screenshots adicionados
- ✅ Política de privacidade configurada
- ✅ Classificação de conteúdo preenchida
- ✅ AAB carregado
- ✅ Notas de versão preenchidas
- ✅ Todos os erros corrigidos

### 9.2 Publicar

1. Na página da versão, clique em **Revisar versão**
2. Revise todas as informações
3. Clique em **Iniciar lançamento para produção**

### 9.3 Aguardar Revisão

- **Primeira publicação:** 1-7 dias úteis
- **Atualizações futuras:** Geralmente 1-3 dias úteis
- Você receberá email quando for aprovado ou se houver problemas

---

## 🔄 Passo 10: Atualizar o App (Futuras Versões)

Quando quiser publicar uma atualização:

1. **Incrementar versão no app.json:**
   ```json
   {
     "version": "1.0.1",  // Nova versão
     "android": {
       "versionCode": 2  // Sempre incrementar
     }
   }
   ```

2. **Gerar novo build:**
   ```bash
   eas build --platform android --profile production
   ```

3. **Upload na Play Console:**
   - Vá em **Lançamento > Produção**
   - Clique em **Criar nova versão**
   - Faça upload do novo AAB
   - Adicione notas de versão
   - Publique

---

## 📊 Checklist Final

Antes de publicar, certifique-se de que:

- [ ] Conta Google Play Developer criada e paga
- [ ] app.json configurado com package e versionCode
- [ ] eas.json configurado corretamente
- [ ] Build de produção gerado (.aab)
- [ ] Store listing completo
- [ ] Screenshots adicionados (mínimo 2)
- [ ] Feature graphic adicionada
- [ ] Política de privacidade criada e linkado
- [ ] Classificação de conteúdo preenchida
- [ ] Permissões declaradas
- [ ] AAB carregado na Play Console
- [ ] Notas de versão preenchidas
- [ ] App testado localmente antes do build

---

## 🆘 Problemas Comuns

### Erro: "Package name already exists"
- O package name deve ser único. Altere `com.servicy.app` para algo único como `com.seunome.servicy`

### Erro: "Version code already used"
- Incremente o `versionCode` no app.json

### App não aparece na busca
- Pode levar até 24 horas após publicação para aparecer na busca
- Certifique-se de preencher todas as informações da store listing

### Build falha
- Verifique os logs do EAS Build
- Certifique-se de que todas as dependências estão corretas
- Verifique se há erros de TypeScript/ESLint

---

## 📚 Recursos Úteis

- **EAS Build Docs:** https://docs.expo.dev/build/introduction/
- **Play Console:** https://play.google.com/console
- **Expo Docs:** https://docs.expo.dev/
- **Google Play Policies:** https://play.google.com/about/developer-content-policy/

---

## 💡 Dicas Importantes

1. **Teste internamente primeiro:** Use o track "internal" para testar antes de publicar
2. **Screenshots são importantes:** Use screenshots de qualidade mostrando as melhores features
3. **Descrição atrativa:** Escreva uma descrição clara e com emojis (usando com moderação)
4. **Mantenha atualizado:** Responda reviews e publique atualizações regularmente
5. **Monitore analytics:** Use o Google Play Console para monitorar downloads e reviews

---

**Boa sorte com o lançamento! 🚀**

