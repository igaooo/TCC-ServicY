# 🧪 Guia de Teste no Navegador

Este guia explica como testar as funcionalidades novas no navegador e quais funcionalidades funcionam ou não.

## ✅ Funcionalidades que FUNCIONAM no Navegador

### 1. Sistema de Chat/Mensagens ✅

- **Status**: Funciona completamente
- **Teste**:
  - Acesse o menu → "Conversas"
  - Crie/envie mensagens
  - Teste busca nas conversas
- **Limitações**: Notificações push não funcionam (usa Alert como fallback)

### 2. Busca nas Conversas ✅

- **Status**: Funciona completamente
- **Teste**: Acesse "Conversas" → Botão de busca

### 3. Dashboard de Profissionais ✅

- **Status**: Funciona completamente
- **Teste**: Menu → "Dashboard"

### 4. Indicador de "Digitando..." ✅

- **Status**: Funciona (estrutura implementada)
- **Teste**: Abra um chat e digite

## ⚠️ Funcionalidades com LIMITAÇÕES no Navegador

### 1. Geolocalização e Mapa ⚠️

- **Status**: Funciona parcialmente
- **Problema**: `react-native-maps` não funciona bem no navegador
- **Solução**: Vou criar um fallback para web usando Google Maps embed

### 2. Envio de Imagens/Arquivos ⚠️

- **Status**: Funciona com limitações
- **Teste**: Pode selecionar arquivos, mas upload real precisa de Firebase Storage configurado

### 3. Mensagens de Voz ⚠️

- **Status**: Não funciona no navegador
- **Motivo**: `expo-av` tem limitações na web
- **Solução**: Teste em dispositivo físico

### 4. Notificações Push ⚠️

- **Status**: Funciona parcialmente
- **Comportamento**: Usa Alert como fallback no navegador
- **Teste**: Funciona, mas não é push real

## ❌ Funcionalidades que NÃO FUNCIONAM no Navegador

### 1. Mapa Interativo (react-native-maps)

- **Motivo**: Biblioteca não suporta web nativamente
- **Solução**: Vou criar fallback com Google Maps embed

## 🚀 Como Executar no Navegador

### 1. Instalar dependências (se ainda não instalou)

```bash
npm install
```

### 2. Executar no navegador

```bash
npm run start:web
```

Ou:

```bash
npx expo start --web
```

### 3. Acessar no navegador

O Expo abrirá automaticamente em `http://localhost:8081` (ou porta similar)

## 🔧 Adaptações Necessárias para Web

Vou criar versões adaptadas das telas que não funcionam bem no navegador:

1. **MapScreen**: Fallback com Google Maps embed
2. **ChatScreen**: Já funciona, mas pode melhorar
3. **Notificações**: Já tem fallback implementado

## 📝 Checklist de Teste no Navegador

### Chat e Mensagens

- [ ] Abrir lista de conversas
- [ ] Criar nova conversa
- [ ] Enviar mensagem de texto
- [ ] Buscar nas conversas
- [ ] Ver histórico de mensagens
- [ ] Indicador de leitura (check/check-done)

### Dashboard

- [ ] Visualizar métricas
- [ ] Ver gráficos de evolução
- [ ] Filtrar por período
- [ ] Comparações mensais/trimestrais/anuais

### Busca

- [ ] Buscar profissionais
- [ ] Filtrar por categoria
- [ ] Ver resultados

### Perfil

- [ ] Editar perfil
- [ ] Alterar foto (pode ter limitações)

## 🐛 Problemas Comuns e Soluções

### 1. Erro ao abrir MapScreen

**Problema**: `react-native-maps` não funciona no navegador
**Solução**: Vou criar fallback (ver abaixo)

### 2. Localização não funciona

**Problema**: Navegador precisa de HTTPS para geolocalização
**Solução**:

- Use `localhost` (funciona sem HTTPS)
- Ou configure HTTPS local

### 3. Imagens não carregam

**Problema**: Caminhos relativos podem não funcionar
**Solução**: Verifique se os assets estão na pasta correta

### 4. Firebase não conecta

**Problema**: Verifique se `config/environment.ts` está configurado
**Solução**: Configure as credenciais do Firebase

## 💡 Dicas

1. **Use DevTools**: F12 para inspecionar erros
2. **Console**: Veja logs no console do navegador
3. **Network**: Verifique requisições ao Firebase
4. **Local Storage**: Dados são salvos no localStorage do navegador

## 🔄 Próximos Passos

Vou criar:

1. Fallback do MapScreen para web
2. Melhorias na experiência web
3. Guia de debug específico para web
