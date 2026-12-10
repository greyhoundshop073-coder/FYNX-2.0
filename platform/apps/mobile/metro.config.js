const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

/**
 * The design tokens live outside this package (../../packages/design-tokens), so
 * Metro must watch the workspace root and resolve modules from both node_modules
 * trees. Without this the native bundle cannot resolve `@fynx/design-tokens`.
 */
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '..', '..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
config.resolver.disableHierarchicalLookup = false;

module.exports = config;
