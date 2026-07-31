const path = require("path");

module.exports = {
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
