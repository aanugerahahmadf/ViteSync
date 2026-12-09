import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const files = [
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
    "node_modules/react-native/gradle/libs.versions.toml",
    /kotlin = "2\.2\.0"/g,
    'kotlin = "2.4.10"',
  ],
];

for (const [relativePath, pattern, replacement] of files) {
  const path = join(root, relativePath);
  try {
    const source = await readFile(path, "utf8");
    const updated = source.replace(pattern, replacement);
    if (updated !== source) await writeFile(path, updated);
  } catch {
    // Native folders are optional until `expo prebuild` runs.
  }
}
