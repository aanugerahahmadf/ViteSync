import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const files = [
  [
    "node_modules/@clerk/expo-native-components/android/build.gradle",
    /^[ \t]*id 'org\.jetbrains\.kotlin\.android'\r?\n/gm,
    "",
  ],
  [
    "node_modules/@clerk/expo-native-components/android/build.gradle",
    /  kotlinOptions \{\r?\n    jvmTarget = "17"\r?\n    \/\/ TODO: Remove once clerk-android pins its transitive deps to a Kotlin version compatible with Expo\.\r?\n    \/\/ clerk-android transitive deps \(e\.g\. kotlinx-serialization-core:1\.10\.0\) ship Kotlin 2\.3\.x metadata,\r?\n    \/\/ but Expo SDK 54\/55 uses Kotlin 2\.1\.x\. This flag lets the 2\.1\.x compiler read 2\.3\.x metadata safely\.\r?\n    freeCompilerArgs \+= \['-Xskip-metadata-version-check'\]\r?\n  \}/g,
    ``,
  ],
  [
    "node_modules/@clerk/expo-native-components/android/build.gradle",
    /(\r?\n  \}\r?\n\})\r?\n\r?\n\/\/ clerk-android is compiled with Kotlin 2\.3\.x/g,
    `$1

kotlin {
  compilerOptions {
    jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    freeCompilerArgs.add("-Xskip-metadata-version-check")
  }
}

// clerk-android is compiled with Kotlin 2.3.x`,
  ],
  [
    "node_modules/@clerk/expo-native-components/android/build.gradle",
    /(?:\r?\nkotlin \{\r?\n  compilerOptions \{\r?\n    jvmTarget = org\.jetbrains\.kotlin\.gradle\.dsl\.JvmTarget\.JVM_17\r?\n    freeCompilerArgs\.add\("-Xskip-metadata-version-check"\)\r?\n  \}\r?\n\})+\r?\n\r?\n\/\/ clerk-android is compiled with Kotlin 2\.3\.x/g,
    `

kotlin {
  compilerOptions {
    jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    freeCompilerArgs.add("-Xskip-metadata-version-check")
  }
}

// clerk-android is compiled with Kotlin 2.3.x`,
  ],
  [
    "node_modules/@react-native/gradle-plugin/gradle/libs.versions.toml",
    /kotlin = "2\.2\.0"/g,
    'kotlin = "2.4.10"',
  ],
  [
    "node_modules/expo-modules-autolinking/android/expo-gradle-plugin/build.gradle.kts",
    /kotlin\("jvm"\) version "2\.2\.21" apply false/g,
    'kotlin("jvm") version "2.4.10" apply false',
  ],
  [
    "node_modules/expo-dev-launcher/expo-dev-launcher-gradle-plugin/build.gradle.kts",
    /kotlin\("jvm"\) version "2\.2\.21"/g,
    'kotlin("jvm") version "2.4.10"',
  ],
  [
    "node_modules/expo-modules-core/expo-module-gradle-plugin/build.gradle.kts",
    /kotlin\("jvm"\) version "2\.2\.21"/g,
    'kotlin("jvm") version "2.4.10"',
  ],
  [
    "node_modules/expo-brownfield/gradle-plugins/build.gradle.kts",
    /kotlin\("jvm"\) version "2\.2\.21" apply false/g,
    'kotlin("jvm") version "2.4.10" apply false',
  ],
  [
    "node_modules/react-native-gesture-handler/android/CMakeLists.txt",
    /file\(GLOB_RECURSE rn_gesture_handler_SRCS CONFIGURE_DEPENDS \.\.\/shared\/shadowNodes\/\*\.cpp\)/g,
    `# Keep gesture-handler sources under a short build-local path on Windows.
set(rngh_short_shadow_nodes_dir "\${CMAKE_CURRENT_BINARY_DIR}/s")
file(COPY "\${CMAKE_CURRENT_SOURCE_DIR}/../shared/shadowNodes/" DESTINATION "\${rngh_short_shadow_nodes_dir}")
file(GLOB_RECURSE rn_gesture_handler_SRCS CONFIGURE_DEPENDS "\${rngh_short_shadow_nodes_dir}/*.cpp")`,
  ],
  [
    "node_modules/react-native-gesture-handler/android/CMakeLists.txt",
    /target_include_directories\(react_codegen_rngesturehandler_codegen PUBLIC \.\.\/shared\/shadowNodes\)/g,
    'target_include_directories(react_codegen_rngesturehandler_codegen PUBLIC "${rngh_short_shadow_nodes_dir}")',
  ],
  [
    "node_modules/react-native/gradle/libs.versions.toml",
    /kotlin = "2\.2\.0"/g,
    'kotlin = "2.4.10"',
  ],
  [
    "node_modules/react-native-reanimated/android/build.gradle.kts",
    /"-DCMAKE_OBJECT_PATH_MAX=128"/g,
    '"-DCMAKE_OBJECT_PATH_MAX=256"',
  ],
  [
    "node_modules/jimp-compact/dist/jimp.js",
    /([A-Za-z_$][\w$]*\.Inflate)\.call\(this,([^)]+)\)/g,
    "Object.assign(this, Reflect.construct($1, [$2]))",
  ],
  [
    "node_modules/jimp-compact/dist/jimp.js",
    /([A-Za-z_$][\w$]*\.Inflate)\.call\(this\)/g,
    "Object.assign(this, Reflect.construct($1, []))",
  ],
];

let patchedCount = 0;
for (const [relativePath, pattern, replacement] of files) {
  const path = join(root, relativePath);
  try {
    const source = await readFile(path, "utf8");
    const updated = source.replace(pattern, replacement);
    if (updated !== source) {
      await writeFile(path, updated);
      patchedCount += 1;
      console.log(`patched: ${relativePath}`);
    }
  } catch {
    // Native folders are optional until `expo prebuild` runs.
  }
}

if (patchedCount === 0) {
  console.log("no patch changes needed");
}
