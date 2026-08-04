import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import webpack from "webpack";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CopyPublicPlugin {
  apply(compiler) {
    compiler.hooks.afterEmit.tap("CopyPublicPlugin", () => {
      const from = path.resolve(__dirname, "public");
      const to = path.resolve(__dirname, "build");
      fs.cpSync(from, to, { recursive: true });
    });
  }
}

export default (env = {}, argv = {}) => {
  const mode = argv.mode || "development";
  const target = env.target || "web";
  const sdk = env.sdk || "none";

  return {
    mode,
    entry: path.resolve(__dirname, "src/dev-entry.js"),
    output: {
      filename: "dev-bundle.js",
      path: path.resolve(__dirname, "build"),
      clean: true,
    },
    plugins: [
      new webpack.DefinePlugin({
        __BUILD_TARGET__: JSON.stringify(target),
        __PLATFORM_SDK__: JSON.stringify(sdk),
      }),
      ...(mode === "production" ? [new CopyPublicPlugin()] : []),
    ],
    devServer: {
      host: "0.0.0.0",
      port: "auto",
      hot: false,
      liveReload: true,
      static: [
        {
          directory: path.resolve(__dirname, "public"),
          publicPath: "/",
        },
        {
          directory: path.resolve(__dirname, "src"),
          publicPath: "/src",
        },
      ],
    },
  };
};
