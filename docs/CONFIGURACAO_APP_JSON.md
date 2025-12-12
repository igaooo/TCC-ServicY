# Documentação: app.json

## Descrição
Arquivo de configuração principal do Expo que define metadados, ícones, splash screens, plugins e configurações específicas de plataforma.

**Documentação oficial:** https://docs.expo.dev/guides/config-plugins/

## Configurações Gerais

### `expo.name`
- **Valor:** `"ServicY"`
- **Descrição:** Nome público da aplicação (exibido nas lojas e no dispositivo)
- **Diferença:** Diferente do `name` no package.json (que é interno)

### `expo.slug`
- **Valor:** `"ServicY"`
- **Descrição:** Identificador único do projeto no Expo
- **Uso:** Usado em URLs e identificação do projeto

### `expo.version`
- **Valor:** `"1.0.0"`
- **Descrição:** Versão da aplicação (semantic versioning)
- **Importância:** Incrementado a cada release

### `expo.orientation`
- **Valor:** `"portrait"`
- **Descrição:** Orientação da tela (portrait = retrato, landscape = paisagem)
- **Opções:** `"portrait"`, `"landscape"`, `"default"`

### `expo.icon`
- **Valor:** `"./assets/images/icon.png"`
- **Descrição:** Caminho para o ícone principal da aplicação
- **Requisitos:** 1024x1024px, PNG com fundo transparente
- **Uso:** Ícone exibido na tela inicial do dispositivo

### `expo.scheme`
- **Valor:** `"servicy"`
- **Descrição:** URL scheme para deep linking
- **Uso:** Permite abrir app via URLs como `servicy://profile`
- **Exemplo:** Links externos podem abrir o app usando este scheme

### `expo.userInterfaceStyle`
- **Valor:** `"automatic"`
- **Descrição:** Como o app responde ao tema do sistema
- **Opções:**
  - `"automatic"` - Segue tema do sistema (claro/escuro)
  - `"light"` - Sempre tema claro
  - `"dark"` - Sempre tema escuro

### `expo.newArchEnabled`
- **Valor:** `true`
- **Descrição:** Habilita Nova Arquitetura do React Native
- **Benefícios:** Melhor performance, melhor integração com código nativo
- **Nota:** Requer dependências compatíveis

## Configurações iOS

### `expo.ios.supportsTablet`
- **Valor:** `true`
- **Descrição:** Indica que o app suporta iPad
- **Uso:** Permite instalação e execução em tablets iOS

## Configurações Android

### `expo.android.adaptiveIcon`
- **foregroundImage:** `"./assets/images/adaptive-icon.png"`
  - Imagem principal do ícone adaptativo
  - Deve ser 1024x1024px
  - Parte central será visível (máscara circular/quadrada)
- **backgroundColor:** `"#ffffff"`
  - Cor de fundo do ícone
  - Visível ao redor da imagem em alguns contextos

### `expo.android.edgeToEdgeEnabled`
- **Valor:** `true`
- **Descrição:** Habilita layout edge-to-edge (até as bordas da tela)
- **Uso:** Aproveita toda a tela, incluindo área do notch/barra de navegação
- **Nota:** Requer tratamento de safe areas

## Configurações Web

### `expo.web.bundler`
- **Valor:** `"metro"`
- **Descrição:** Usa Metro Bundler para web (padrão do Expo)
- **Alternativa:** `"webpack"` (não recomendado para Expo Router)

### `expo.web.output`
- **Valor:** `"static"`
- **Descrição:** Gera site estático (SSG - Static Site Generation)
- **Uso:** Ideal para hospedagem em CDN (Vercel, Netlify, etc.)

### `expo.web.favicon`
- **Valor:** `"./assets/images/favicon.png"`
- **Descrição:** Favicon exibido na aba do navegador
- **Requisitos:** 48x48px ou 32x32px, PNG

## Plugins

### `expo-router`
- **Descrição:** Plugin do Expo Router para roteamento baseado em arquivos
- **Função:** Habilita sistema de rotas automático baseado na estrutura de arquivos em `app/`
- **Importância:** Essencial para navegação da aplicação

### `expo-splash-screen`
- **Configuração:**
  - **image:** `"./assets/images/splash-icon.png"` - Imagem central da splash
  - **imageWidth:** `200` - Largura da imagem em pixels
  - **resizeMode:** `"contain"` - Como redimensionar (contain = manter proporção, caber dentro)
  - **backgroundColor:** `"#ffffff"` - Cor de fundo da splash
- **Função:** Configura tela de splash (tela de carregamento inicial)
- **Uso:** Exibida enquanto app carrega

### `expo-web-browser`
- **Descrição:** Plugin para abrir URLs em navegador externo
- **Função:** Habilita `expo-web-browser` API
- **Uso:** Links externos, OAuth, etc.

## Experiments (Recursos Experimentais)

### `expo.experiments.typedRoutes`
- **Valor:** `true`
- **Descrição:** Habilita rotas tipadas do Expo Router
- **Benefício:** Autocomplete e verificação de tipos para navegação
- **Exemplo:** `router.push('/profile')` terá autocomplete de rotas válidas
- **Status:** Experimental, mas estável

## Estrutura de Arquivos de Assets

```
assets/
  images/
    icon.png              # Ícone principal (1024x1024)
    adaptive-icon.png    # Ícone adaptativo Android (1024x1024)
    favicon.png          # Favicon web (48x48)
    splash-icon.png      # Ícone da splash screen
```

## Comandos Relacionados

```bash
# Gerar ícones e splash screens automaticamente
npx expo prebuild

# Verificar configuração
npx expo config

# Iniciar com configuração específica
expo start --ios
expo start --android
expo start --web
```

## Boas Práticas

1. **Ícones:** Sempre use PNG com fundo transparente
2. **Tamanhos:** Siga os tamanhos recomendados para cada plataforma
3. **Cores:** Use cores consistentes entre ícone e splash
4. **Testes:** Teste em dispositivos reais para verificar aparência
5. **Versão:** Incremente versão a cada release nas lojas

## Troubleshooting

### Ícone não aparece corretamente
- Verifique tamanho e formato (PNG, 1024x1024)
- Execute `npx expo prebuild --clean`

### Splash screen muito grande/pequena
- Ajuste `imageWidth` no plugin `expo-splash-screen`
- Teste diferentes valores (100, 200, 300)

### Tema não muda automaticamente
- Verifique `userInterfaceStyle: "automatic"`
- Certifique-se que componentes usam `useColorScheme`

