const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("node:fs");
const path = require("node:path");

const GRADLE_VERSION = "9.8.0";
const GRADLE_DISTRIBUTION_URL =
  `https\\://services.gradle.org/distributions/gradle-${GRADLE_VERSION}-bin.zip`;

module.exports = function withGradle98(config) {
  return withDangerousMod(config, [
    "android",
    async (config) => {
      const wrapperPath = path.join(
        config.modRequest.platformProjectRoot,
        "gradle",
        "wrapper",
        "gradle-wrapper.properties",
      );

      if (!fs.existsSync(wrapperPath)) {
        throw new Error(
          `Gradle wrapper tidak ditemukan: ${wrapperPath}. Jalankan expo prebuild kembali.`,
        );
      }

      const contents = fs.readFileSync(wrapperPath, "utf8");
      const distributionLine = `distributionUrl=${GRADLE_DISTRIBUTION_URL}`;
      const updatedContents = contents.match(/^distributionUrl=.*$/m)
        ? contents.replace(/^distributionUrl=.*$/m, distributionLine)
        : `${contents.trimEnd()}\n${distributionLine}\n`;

      fs.writeFileSync(wrapperPath, updatedContents);

      return config;
    },
  ]);
};
