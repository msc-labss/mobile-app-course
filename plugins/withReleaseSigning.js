// Signs Android release builds with the owner's upload key.
//
// The generated android/app/build.gradle reads the keystore path, alias and
// passwords from HABITS_UPLOAD_* environment variables when Gradle runs. Only
// the variable names are written into the file, never their values. A release
// task graph without all four variables (or with a missing keystore file) stops
// before any task runs; debug builds are not checked.
//
// Plain CommonJS: Expo loads plugins listed in app.json with Node, untranspiled.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// @generated withReleaseSigning';

const SIGNING_CONFIG = `        ${MARKER}: values come from the environment at build time
        release {
            def uploadStoreFile = System.getenv("HABITS_UPLOAD_STORE_FILE")
            def uploadKeyAlias = System.getenv("HABITS_UPLOAD_KEY_ALIAS")
            def uploadStorePassword = System.getenv("HABITS_UPLOAD_STORE_PASSWORD")
            def uploadKeyPassword = System.getenv("HABITS_UPLOAD_KEY_PASSWORD")
            if (uploadStoreFile) { storeFile = file(uploadStoreFile) }
            if (uploadKeyAlias) { keyAlias = uploadKeyAlias }
            if (uploadStorePassword) { storePassword = uploadStorePassword }
            if (uploadKeyPassword) { keyPassword = uploadKeyPassword }
        }
`;

const RELEASE_CHECK = `
${MARKER}: stop release builds that cannot be signed with the upload key
gradle.taskGraph.whenReady { graph ->
    def releaseTask = ~/^(bundle|assemble|package|sign|install|validateSigning)Release.*/
    if (!graph.allTasks.any { it.project == project && it.name ==~ releaseTask }) return
    def problems = []
    ["HABITS_UPLOAD_STORE_FILE", "HABITS_UPLOAD_KEY_ALIAS", "HABITS_UPLOAD_STORE_PASSWORD", "HABITS_UPLOAD_KEY_PASSWORD"].each { name ->
        if (!System.getenv(name)) problems << name + " (not set)"
    }
    def uploadStoreFile = System.getenv("HABITS_UPLOAD_STORE_FILE")
    if (uploadStoreFile && !file(uploadStoreFile).isFile()) problems << "HABITS_UPLOAD_STORE_FILE (file does not exist)"
    if (problems) throw new GradleException("Release signing needs " + problems.join(", ") + ". See README, 'Release build'.")
}
`;

const SIGNING_CONFIGS_ANCHOR = /^([ \t]*)signingConfigs \{[ \t]*\n/m;
const RELEASE_DEBUG_SIGNING = /(\n[ \t]*release \{[^{}]*?)signingConfig signingConfigs\.debug\b/;

function addReleaseSigning(contents) {
  if (contents.includes(MARKER)) return contents;

  const configs = SIGNING_CONFIGS_ANCHOR.exec(contents);
  if (!configs) {
    throw new Error('withReleaseSigning: no "signingConfigs {" block in android/app/build.gradle');
  }
  const insertAt = configs.index + configs[0].length;
  const buildTypesAt = contents.indexOf('buildTypes {', insertAt);
  if (buildTypesAt === -1) {
    throw new Error(
      'withReleaseSigning: no "buildTypes {" block after "signingConfigs {" in android/app/build.gradle'
    );
  }
  const buildTypes = contents.slice(buildTypesAt);
  if (!RELEASE_DEBUG_SIGNING.test(buildTypes)) {
    throw new Error(
      'withReleaseSigning: the release build type has no "signingConfig signingConfigs.debug" line in android/app/build.gradle'
    );
  }

  const withConfig =
    contents.slice(0, insertAt) + SIGNING_CONFIG + contents.slice(insertAt, buildTypesAt);
  const withReleaseType = buildTypes.replace(
    RELEASE_DEBUG_SIGNING,
    '$1signingConfig signingConfigs.release'
  );
  return withConfig + withReleaseType.replace(/\n*$/, '\n') + RELEASE_CHECK;
}

function withReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      throw new Error('withReleaseSigning: android/app/build.gradle must be Groovy');
    }
    config.modResults.contents = addReleaseSigning(config.modResults.contents);
    return config;
  });
}

module.exports = withReleaseSigning;
module.exports.default = withReleaseSigning;
module.exports.addReleaseSigning = addReleaseSigning;
