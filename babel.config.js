/**
 * Configuração do Babel - Transpilador JavaScript/TypeScript
 * 
 * O Babel converte código JavaScript/TypeScript moderno (ES6+, JSX, TypeScript)
 * para versões compatíveis com React Native e diferentes plataformas.
 * 
 * @see https://babeljs.io/docs/en/configuration
 */

module.exports = function (api) {
  // Habilita cache do Babel para melhor performance
  // O cache armazena resultados de transpilação para evitar reprocessamento
  api.cache(true);
  
  return {
    // Preset do Expo: inclui todas as transformações necessárias para Expo/React Native
    // Suporta: JSX, TypeScript, sintaxe moderna do JavaScript, etc.
    presets: ['babel-preset-expo'],
    
    plugins: [
      // Plugin obrigatório para react-native-reanimated funcionar corretamente
      // Deve ser o ÚLTIMO plugin na lista (ordem importa!)
      // Reanimated é uma biblioteca de animações de alto desempenho
      'react-native-reanimated/plugin',
    ],
  };
};
