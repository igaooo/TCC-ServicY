const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configurar para web
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Resolver problemas do Firebase
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// Ignorar arquivos problemáticos do Firebase
config.resolver.blockList = [
  /node_modules\/@firebase\/util\/dist\/postinstall\.mjs$/,
];

module.exports = config;
