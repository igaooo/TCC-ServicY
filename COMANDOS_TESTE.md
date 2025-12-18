# 🚀 Comandos Rápidos para Testar

## Executar no Navegador

```bash
npm run start:web
```

Ou:

```bash
npx expo start --web
```

## Executar no Dispositivo/Emulador

```bash
# Android
npm run android

# iOS
npm run ios

# Expo Go (scanear QR code)
npm start
```

## Instalar Dependências Novas

Se você adicionou novas dependências, execute:

```bash
npm install
```

## Limpar Cache (se tiver problemas)

```bash
# Limpar cache do Expo
npx expo start -c

# Limpar node_modules e reinstalar
rm -rf node_modules
npm install
```

## Verificar Erros

```bash
# Linter
npm run lint

# TypeScript check
npx tsc --noEmit
```

