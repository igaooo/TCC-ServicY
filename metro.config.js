/**
 * Configuração do Metro Bundler
 * 
 * Metro é o empacotador JavaScript usado pelo React Native/Expo.
 * Ele processa e empacota todo o código JavaScript/TypeScript e assets
 * em bundles otimizados para cada plataforma (iOS, Android, Web).
 * 
 * @see https://docs.expo.dev/guides/customizing-metro/
 */

const { getDefaultConfig } = require('expo/metro-config');

// Obtém configuração padrão do Expo e personaliza para este projeto
const config = getDefaultConfig(__dirname);

/**
 * Configuração de plataformas suportadas
 * Define quais plataformas o Metro deve considerar ao resolver módulos
 * 'native' é uma plataforma genérica para código compartilhado
 */
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

/**
 * Ordem de resolução de campos do package.json
 * 
 * Quando o Metro resolve um módulo, ele verifica estes campos nesta ordem:
 * 1. 'react-native' - Versão específica para React Native
 * 2. 'browser' - Versão para navegadores/web
 * 3. 'main' - Versão padrão/fallback
 * 
 * Isso resolve problemas de compatibilidade do Firebase entre plataformas
 */
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

/**
 * Lista de arquivos que devem ser ignorados pelo Metro
 * 
 * Alguns arquivos do Firebase causam problemas no bundling:
 * - postinstall.mjs: Script de pós-instalação que não deve ser incluído no bundle
 * 
 * Usa regex para bloquear caminhos específicos dentro de node_modules
 */
config.resolver.blockList = [
  /node_modules\/@firebase\/util\/dist\/postinstall\.mjs$/,
];

module.exports = config;
