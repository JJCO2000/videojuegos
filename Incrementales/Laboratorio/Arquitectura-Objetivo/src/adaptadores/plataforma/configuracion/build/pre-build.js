const fs = require("fs");
const paths = require("./rutas-build.cjs");
const browserslist = require("browserslist-useragent-regexp");

const userAgentRegExp = browserslist.getUserAgentRegExp({ allowHigherVersions: true });
const checkFunction = `export const supportedBrowsers = ${userAgentRegExp};`;
fs.writeFileSync(paths.supportedBrowsers, checkFunction);

const firebaseConfig = process.env.FIREBASE_CONFIG;
if (firebaseConfig) {
  fs.writeFileSync(
    paths.firebaseConfig,
    `export const firebaseConfig = ${firebaseConfig};`
  );
}
