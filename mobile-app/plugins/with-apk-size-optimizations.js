const { withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Local Expo config plugin to further reduce Android release APK size:
 * 1. Restricts packaged AndroidX/system string resources to English ("en"),
 *    stripping 80+ unused language tables from resources.arsc.
 * 2. Cleans unused reanimated ProGuard keep rules and strips verbose/debug
 *    android.util.Log calls in release builds.
 */
function withApkSizeOptimizations(config) {
  config = withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;

    if (!contents.includes('resourceConfigurations')) {
      contents = contents.replace(
        /(defaultConfig\s*\{)/,
        `$1\n        resourceConfigurations += ["en"]`
      );
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });

  config = withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const proguardPath = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'proguard-rules.pro'
      );

      if (fs.existsSync(proguardPath)) {
        let rules = await fs.promises.readFile(proguardPath, 'utf8');
        rules = rules.replace(
          /# react-native-reanimated\r?\n-keep class com\.swmansion\.reanimated\.\*\* \{ \*; \}\r?\n?/,
          ''
        );

        const logStripMarker = '# Strip verbose/debug Android logs in release builds';
        if (!rules.includes(logStripMarker)) {
          rules =
            rules.trimEnd() +
            `\n\n${logStripMarker}\n` +
            `-assumenosideeffects class android.util.Log {\n` +
            `    public static boolean isLoggable(java.lang.String, int);\n` +
            `    public static int v(...);\n` +
            `    public static int d(...);\n` +
            `    public static int i(...);\n` +
            `}\n`;
        }

        await fs.promises.writeFile(proguardPath, rules, 'utf8');
      }

      return modConfig;
    },
  ]);

  return config;
}

module.exports = withApkSizeOptimizations;
