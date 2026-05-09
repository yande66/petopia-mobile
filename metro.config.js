const { getDefaultConfig } = require('@expo/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

// Match tsconfig.json path aliases already defined in babel.config.js
defaultConfig.resolver.alias = {
  ...defaultConfig.resolver.alias,
  '@': './src',
  '@shared': './src/shared',
  '@features': './src/features',
  '@navigation': './src/navigation',
  '@assets': './assets',
};

module.exports = defaultConfig;
