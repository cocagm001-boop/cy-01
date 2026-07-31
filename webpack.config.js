import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  mode: "development",
  entry: path.resolve(__dirname, "src/dev-entry.js"),
  output: {
    filename: "dev-bundle.js",
    path: path.resolve(__dirname, "dist"),
    clean: true,
  },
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
