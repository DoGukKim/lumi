const path = require('path');

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const REVENUECAT_INTERNAL = `${path.sep}@revenuecat${path.sep}purchases-typescript-internal${path.sep}`;

// SDK 58의 @expo/log-box/LogBox 는 package exports 서브패스다.
// exports 해석을 프로젝트 전체에서 끄면 이 경로를 찾지 못한다.
// RevenueCat 내부 패키지만 exports 필드가 없는데도 상대 require가 깨지므로,
// 그 패키지 안에서 시작하는 해석만 고전 방식으로 돌린다.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (context.originModulePath?.includes(REVENUECAT_INTERNAL)) {
    return context.resolveRequest(
      { ...context, unstable_enablePackageExports: false },
      moduleName,
      platform,
    );
  }

  return context.resolveRequest(context, moduleName, platform);
};

// Drizzle ORM 마이그레이션의 .sql 파일을 Metro가 번들에 포함하도록 허용
config.resolver.sourceExts.push('sql');

// Android vector drawable(@expo/ui Icon)의 .xml 파일을 Metro가 번들에 포함하도록 허용
config.resolver.sourceExts.push('xml');

module.exports = config;
