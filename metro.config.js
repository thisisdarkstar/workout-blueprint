const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite v14 uses ESM export syntax in its build files which breaks
// Metro's package exports resolution on Node.js v24. Disable strict exports
// enforcement so Metro falls back to the 'main' field in package.json.
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
