const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The marketing site is static HTML. Keep it out of the app bundle.
config.resolver.blockList.push(/[/\\]site[/\\].*/);

module.exports = config;
