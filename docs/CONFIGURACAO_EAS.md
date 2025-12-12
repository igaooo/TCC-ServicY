# Documentação: eas.json

## Descrição
Configuração do EAS (Expo Application Services) Build para gerar builds nativos (APK/IPA) para distribuição.

**Documentação oficial:** https://docs.expo.dev/build/introduction/

## Estrutura

### `cli.version`
- **Valor:** `">= 5.9.1"`
- **Descrição:** Versão mínima do EAS CLI necessária para este projeto
- **Uso:** Garante que desenvolvedores usem uma versão compatível do CLI

### `build.development`
- **Propósito:** Build de desenvolvimento com dev client habilitado
- **Características:**
  - `developmentClient: true` - Permite usar Expo Dev Tools e hot reload em builds nativos
  - `distribution: "internal"` - Distribuição interna para testes dentro da equipe
- **Uso:** Para testar em dispositivos físicos com ferramentas de desenvolvimento

### `build.preview`
- **Propósito:** Build de preview - versão de teste antes da produção
- **Características:**
  - Sem dev client (mais próximo da produção)
  - `distribution: "internal"` - Ainda distribuição interna
- **Uso:** Para testes finais antes de publicar nas lojas

### `build.production`
- **Propósito:** Build de produção - versão final para lojas (Play Store/App Store)
- **Características:**
  - Otimizado para performance
  - Sem dev tools
  - Pronto para distribuição pública
- **Uso:** Build final para publicação

### `submit.production`
- **Propósito:** Configurações para submissão automática às lojas
- **Uso:** Pode incluir credenciais de loja para submissão automatizada

## Comandos Úteis

```bash
# Build de desenvolvimento
eas build --profile development --platform android
eas build --profile development --platform ios

# Build de preview
eas build --profile preview --platform android

# Build de produção
eas build --profile production --platform android
eas build --profile production --platform ios

# Submeter à loja
eas submit --platform android
eas submit --platform ios
```

