const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 우회: Metro 0.83+에서 package exports가 켜져 있으면
// @revenuecat/purchases-typescript-internal의 서브패스 해석이 실패한다.
// 이 패키지에는 "exports" 필드가 없는데도 Metro가 dist/index.js 내부의
// require("./errors") 같은 상대 경로를 해석하지 못한다.
config.resolver.unstable_enablePackageExports = false;

// Drizzle ORM 마이그레이션의 .sql 파일을 Metro가 번들에 포함하도록 허용
config.resolver.sourceExts.push('sql');

// Android vector drawable(@expo/ui Icon)의 .xml 파일을 Metro가 번들에 포함하도록 허용
config.resolver.sourceExts.push('xml');

module.exports = config;
