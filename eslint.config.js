/**
 * Configuração do ESLint - Analisador de Código
 * 
 * ESLint identifica e reporta padrões problemáticos no código JavaScript/TypeScript.
 * Ajuda a manter consistência, qualidade e prevenir bugs comuns.
 * 
 * @see https://docs.expo.dev/guides/using-eslint/
 * @see https://eslint.org/docs/latest/use/configure/
 */

const { defineConfig } = require('eslint/config');
// Configuração base do Expo com regras otimizadas para React Native/Expo
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  // Aplica todas as regras do Expo (inclui regras do React, TypeScript, etc.)
  expoConfig,
  
  {
    // Arquivos/diretórios que o ESLint deve ignorar completamente
    // 'dist/*' - Diretório de build/compilação (gerado automaticamente)
    ignores: ['dist/*'],
  },
]);

/**
 * Para executar o ESLint manualmente:
 * npm run lint
 * 
 * Para corrigir automaticamente problemas corrigíveis:
 * npx eslint . --fix
 */
