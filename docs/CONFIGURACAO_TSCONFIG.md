# Documentação: tsconfig.json

## Descrição
Arquivo de configuração do compilador TypeScript que define como o TypeScript deve processar e verificar o código do projeto.

**Documentação oficial:** https://www.typescriptlang.org/tsconfig

## Estrutura

### `extends`
- **Valor:** `"expo/tsconfig.base"`
- **Descrição:** Herda configurações base do Expo
- **Benefício:** Inclui configurações otimizadas para React Native/Expo automaticamente
- **Conteúdo base:** Paths, tipos do React Native, configurações de JSX, etc.

## Compiler Options

### `strict`
- **Valor:** `true`
- **Descrição:** Habilita todas as verificações rigorosas de tipo
- **Efeitos:**
  - `noImplicitAny`: Erro se tipo não for inferido
  - `strictNullChecks`: Verifica null/undefined
  - `strictFunctionTypes`: Verificação rigorosa de tipos de função
  - `strictPropertyInitialization`: Propriedades de classe devem ser inicializadas
  - E mais...
- **Benefício:** Previne muitos bugs comuns, código mais seguro
- **Trade-off:** Requer mais anotações de tipo explícitas

### `jsx`
- **Valor:** `"react-jsx"`
- **Descrição:** Como processar JSX no código
- **Opções:**
  - `"react-jsx"` - Usa nova transformação JSX (React 17+)
  - `"react"` - Transformação clássica (React 16)
  - `"preserve"` - Mantém JSX como está
- **Uso:** `"react-jsx"` não requer importar React em cada arquivo JSX

### `esModuleInterop`
- **Valor:** `true`
- **Descrição:** Permite importar módulos CommonJS como ES modules
- **Exemplo:** `import * as React from 'react'` funciona mesmo se React for CommonJS
- **Benefício:** Compatibilidade entre sistemas de módulos

### `allowSyntheticDefaultImports`
- **Valor:** `true`
- **Descrição:** Permite `import React from 'react'` mesmo sem default export
- **Uso:** Facilita imports de bibliotecas que não têm default export
- **Requisito:** Requer `esModuleInterop: true`

### `paths`
- **Configuração:**
  ```json
  "paths": {
    "@/*": ["./*"]
  }
  ```
- **Descrição:** Define aliases de caminho para imports
- **Uso:** Permite usar `@/components/Button` ao invés de `../../components/Button`
- **Exemplo:**
  ```typescript
  // Ao invés de:
  import { Button } from '../../../components/Button';
  
  // Pode usar:
  import { Button } from '@/components/Button';
  ```
- **Benefício:** Imports mais limpos e fáceis de refatorar

## Include

### `include`
- **Valores:**
  - `"**/*.ts"` - Todos os arquivos TypeScript
  - `"**/*.tsx"` - Todos os arquivos TypeScript com JSX
  - `".expo/types/**/*.ts"` - Tipos gerados pelo Expo
  - `"expo-env.d.ts"` - Definições de ambiente do Expo
- **Descrição:** Arquivos que o TypeScript deve processar
- **Nota:** `**/*` significa recursivo em todos os diretórios

## Exclude (Implícito)

Por padrão, TypeScript exclui:
- `node_modules/`
- Arquivos listados no `.gitignore` (se configurado)
- Arquivos de build

## Configurações Adicionais Recomendadas

Você pode adicionar estas opções se necessário:

```json
{
  "compilerOptions": {
    // ... outras opções ...
    
    // Gera arquivos .d.ts (declarações de tipo)
    "declaration": false,
    
    // Diretório de saída (geralmente não usado em React Native)
    "outDir": "./dist",
    
    // Remove comentários do código compilado
    "removeComments": false,
    
    // Não emite arquivos (apenas verifica tipos)
    "noEmit": true,
    
    // Permite JavaScript nos arquivos .ts
    "allowJs": true,
    
    // Verifica tipos em arquivos .js
    "checkJs": false,
    
    // Resolve módulos (Node, etc.)
    "moduleResolution": "node",
    
    // Versão do ECMAScript alvo
    "target": "ES2020",
    
    // Sistema de módulos
    "module": "ESNext",
    
    // Biblioteca de tipos incluídas
    "lib": ["ES2020", "DOM", "DOM.Iterable"]
  }
}
```

## Verificação de Tipos

### Comandos
```bash
# Verificar tipos sem compilar
npx tsc --noEmit

# Verificar tipos em modo watch
npx tsc --noEmit --watch

# Verificar tipos específicos
npx tsc --noEmit app/**/*.tsx
```

### No Editor (VS Code)
- TypeScript verifica automaticamente enquanto você digita
- Erros aparecem sublinhados em vermelho
- Hover mostra tipos e documentação

## Troubleshooting

### Erro: "Cannot find module"
- Verifique se `paths` está configurado corretamente
- Reinicie o servidor TypeScript no VS Code (Ctrl+Shift+P → "TypeScript: Restart TS Server")
- Verifique se o módulo existe em `node_modules`

### Erro: "Property does not exist on type"
- Verifique se tipos estão instalados: `npm install --save-dev @types/package-name`
- Verifique se `strict` não está muito rigoroso para seu caso

### Imports com `@/` não funcionam
- Verifique se `paths` está configurado
- Reinicie o servidor TypeScript
- Verifique se Metro Bundler está usando a mesma configuração (pode precisar configurar em `metro.config.js`)

## Boas Práticas

1. **Sempre use `strict: true`** - Previne muitos bugs
2. **Use tipos explícitos** - Não confie apenas em inferência
3. **Defina interfaces** - Para objetos complexos, use interfaces em `types/`
4. **Evite `any`** - Use `unknown` ou tipos específicos
5. **Documente tipos complexos** - Use JSDoc para documentar

