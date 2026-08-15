const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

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

// Helper function to recursively minify JSON files
function minifyJsonFiles(dir) {
  if (!fs.existsSync(dir)) return;

  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);

    if (fs.statSync(fullPath).isDirectory()) {
      minifyJsonFiles(fullPath); // Search subdirectories recursively
    } else if (fullPath.endsWith(".json")) {
      try {
        const content = fs.readFileSync(fullPath, "utf8");
        // Parsing and stringifying natively strips all whitespace and line breaks
        const minified = JSON.stringify(JSON.parse(content));
        fs.writeFileSync(fullPath, minified, "utf8");
      } catch (error) {
        console.error(`Failed to minify ${fullPath}:`, error.message);
      }
    }
  }
}

console.log(`Building for platform: ${platform || "none"}`);

// 1. Run Webpack
execFileSync("webpack", webpackArgs, {
  stdio: "inherit",
  env: platform
    ? { ...process.env, COCAGAMES_PLATFORM: platform }
    : process.env,
});

// 2. Run Javascript Obfuscator
console.log("\n> Obfuscating code in 'build' directory...");
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
execFileSync(npx, ["javascript-obfuscator", "build", "--output", "build"], {
  stdio: "inherit",
});

// 3. Minify JSON files
console.log("\n> Minifying JSON files...");
minifyJsonFiles("build");

// 4. Conditionally Archive
if (shouldArchive) {
  const archiveName = platform ? `build-${platform}.zip` : "build.zip";
  console.log(
    `\n> Executing: node scripts/archive-build.cjs build ${archiveName}`,
  );
  execFileSync("node", ["scripts/archive-build.cjs", "build", archiveName], {
    stdio: "inherit",
  });
}
