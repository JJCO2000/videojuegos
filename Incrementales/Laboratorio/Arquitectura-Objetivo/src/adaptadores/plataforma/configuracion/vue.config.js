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
  configureWebpack: {
    devtool: DEV ? "eval-source-map" : "source-map",
    resolve: {
      alias: { "@": paths.src },
      modules: [paths.dependencies, "node_modules"]
    },
  }
};
