const { execFileSync } = require("node:child_process");

const args = process.argv.slice(2);
const shouldArchive =
  args.includes("--archive") || process.env.npm_config_archive === "true";

const platform =
  process.env.COCAGAMES_PLATFORM ||
  process.env.npm_config_COCAGAMES_PLATFORM ||
  process.env.npm_config_cocagames_platform;

const webpackArgs = ["--mode", "production", "--config", "webpack.config.js"];

if (platform) {
  webpackArgs.push(
    "--env",
    `sdk=${platform}`,
    "--env",
    `target=${platform}`,
    "--env",
    `COCAGAMES_PLATFORM=${platform}`,
  );
}

console.log(`Building for platform: ${platform || "none"}`);

execFileSync("webpack", webpackArgs, {
  stdio: "inherit",
  env: platform
    ? { ...process.env, COCAGAMES_PLATFORM: platform }
    : process.env,
});

if (shouldArchive) {
  const archiveName = platform ? `build-${platform}.zip` : "build.zip";
  console.log(
    `\n> Executing: node scripts/archive-build.cjs build ${archiveName}`,
  );
  execFileSync("node", ["scripts/archive-build.cjs", "build", archiveName], {
    stdio: "inherit",
  });
}
