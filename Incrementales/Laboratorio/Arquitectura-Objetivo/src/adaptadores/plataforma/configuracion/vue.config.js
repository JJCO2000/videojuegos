/**
 * @type {import('@vue/cli-service').ProjectOptions}
 */

const paths = require("./build/rutas-build.cjs");

const DEV = process.env.VUE_APP_DEV === "true";
const STEAM = process.env.VUE_APP_STEAM === "true";

module.exports = {
  publicPath: "./",
  lintOnSave: false,
  outputDir: STEAM ? paths.steamDist : paths.dist,
  pages: {
    index: { entry: paths.entry, template: paths.template }
  },
  chainWebpack(config) {
    const CopyPlugin = require("copy-webpack-plugin");
    config.plugin("public-classified").use(CopyPlugin, [{
      patterns: [{ from: paths.publicDir, to: ".", globOptions: { ignore: ["**/index.html"] } }]
    }]);
  },
  configureWebpack: {
    devtool: DEV ? "eval-source-map" : "source-map",
    resolve: {
      alias: { "@": paths.src },
      modules: [paths.dependencies, "node_modules"]
    },
  }
};
