const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix: @revenuecat/purchases-typescript-internal subpath resolution fails
// with Metro's package exports enabled (Metro 0.83+).
// The package has no "exports" field but Metro fails to resolve internal
// require("./errors") etc. from its dist/index.js.
config.resolver.unstable_enablePackageExports = false;

// Allow Metro to bundle .sql files for Drizzle ORM migrations
config.resolver.sourceExts.push('sql');

// Allow Metro to bundle .xml files for Android vector drawables (@expo/ui Icon)
config.resolver.sourceExts.push('xml');

module.exports = config;
