/* global __dirname */
const {
  withDangerousMod,
  withAndroidManifest,
  withAppBuildGradle,
  withProjectBuildGradle,
  withMainApplication,
} = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const WIDGET_SRC_DIR = path.resolve(__dirname, 'android-widget');

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 1 & 2. Kotlin 소스 + XML 리소스 복사
function withWidgetFiles(config) {
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const androidRoot = path.join(projectRoot, 'android', 'app', 'src', 'main');

      const kotlinDest = path.join(androidRoot, 'java', 'com', 'oneforall', 'lumi', 'widget');
      copyDirRecursive(path.join(WIDGET_SRC_DIR, 'widget'), kotlinDest);

      const xmlDest = path.join(androidRoot, 'res', 'xml');
      fs.mkdirSync(xmlDest, { recursive: true });
      fs.copyFileSync(
        path.join(WIDGET_SRC_DIR, 'res', 'xml', 'lumi_widget_info.xml'),
        path.join(xmlDest, 'lumi_widget_info.xml'),
      );

      return cfg;
    },
  ]);
}

// 3. AndroidManifest.xml 에 위젯 receiver 등록
function withWidgetManifest(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults;
    const app = manifest.manifest.application?.[0];
    if (!app) return cfg;

    if (!app.receiver) {
      app.receiver = [];
    }

    const alreadyExists = app.receiver.some(
      (r) => r.$?.['android:name'] === '.widget.LumiWidgetReceiver',
    );
    if (alreadyExists) return cfg;

    app.receiver.push({
      $: {
        'android:name': '.widget.LumiWidgetReceiver',
        'android:exported': 'true',
      },
      'intent-filter': [
        {
          action: [{ $: { 'android:name': 'android.appwidget.action.APPWIDGET_UPDATE' } }],
        },
      ],
      'meta-data': [
        {
          $: {
            'android:name': 'android.appwidget.provider',
            'android:resource': '@xml/lumi_widget_info',
          },
        },
      ],
    });

    return cfg;
  });
}

// 4. 루트 build.gradle 에 compose-compiler-gradle-plugin classpath 추가
function withWidgetProjectBuildGradle(config) {
  return withProjectBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;

    if (!contents.includes('compose-compiler-gradle-plugin')) {
      contents = contents.replace(
        "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')",
        "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')\n    classpath('org.jetbrains.kotlin:compose-compiler-gradle-plugin')",
      );
    }

    cfg.modResults.contents = contents;
    return cfg;
  });
}

// 5. app/build.gradle 수정 (Compose plugin, buildFeatures, Glance 의존성)
function withWidgetBuildGradle(config) {
  return withAppBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;

    // 4a. Compose 컴파일러 플러그인 적용 (apply plugin: "org.jetbrains.kotlin.plugin.compose")
    if (!contents.includes('org.jetbrains.kotlin.plugin.compose')) {
      contents = contents.replace(
        'apply plugin: "com.facebook.react"',
        'apply plugin: "com.facebook.react"\napply plugin: "org.jetbrains.kotlin.plugin.compose"',
      );
    }

    // 4b. android {} 블록 안에 buildFeatures { compose true } 삽입
    if (!contents.includes('compose true') && !contents.includes('compose = true')) {
      contents = contents.replace(
        /android\s*\{/,
        'android {\n    buildFeatures {\n        compose true\n    }\n',
      );
    }

    // 4c. Glance 의존성
    if (!contents.includes('glance-appwidget')) {
      contents = contents.replace(
        /dependencies\s*\{/,
        'dependencies {\n    implementation "androidx.glance:glance-appwidget:1.1.1"',
      );
    }

    cfg.modResults.contents = contents;
    return cfg;
  });
}

// 5. MainApplication.kt 에 LumiWidgetPackage 등록
function withWidgetMainApplication(config) {
  return withMainApplication(config, (cfg) => {
    let contents = cfg.modResults.contents;

    // 5a. import 추가
    const importLine = 'import com.oneforall.lumi.widget.LumiWidgetPackage';
    if (!contents.includes(importLine)) {
      contents = contents.replace(
        /import com\.facebook\.react\.PackageList/,
        `import com.facebook.react.PackageList\n${importLine}`,
      );
    }

    // 5b. packages.add(LumiWidgetPackage()) 추가
    const addLine = 'LumiWidgetPackage()';
    if (!contents.includes(addLine)) {
      // Expo 54+ 템플릿: PackageList(this).packages.apply { ... }
      const applyPattern = /(PackageList\(this\)\.packages\.apply\s*\{)/;
      // 이전 템플릿: val packages = PackageList(this).packages
      const valPattern = /val packages = PackageList\(this\)\.packages/;

      if (applyPattern.test(contents)) {
        contents = contents.replace(applyPattern, `$1\n              add(LumiWidgetPackage())`);
      } else if (valPattern.test(contents)) {
        contents = contents.replace(
          valPattern,
          `val packages = PackageList(this).packages\n          packages.add(LumiWidgetPackage())`,
        );
      }
    }

    cfg.modResults.contents = contents;
    return cfg;
  });
}

function withLumiWidget(config) {
  config = withWidgetFiles(config);
  config = withWidgetManifest(config);
  config = withWidgetProjectBuildGradle(config);
  config = withWidgetBuildGradle(config);
  config = withWidgetMainApplication(config);
  return config;
}

module.exports = withLumiWidget;
