import { sha512_256 } from "js-sha512";

// Canonical configuration; presentation creates its Theme instances from these entries.
export const themeCatalog = [
    /* eslint-disable no-multi-spaces */
    // Note that "Normal" is a special case where dark is overridden elsewhere with whether or not the UI is Modern
    ["Normal", {                                                         }],
    ["Metro", {              metro: true,                               }],
    ["Dark", { dark: true,                                             }],
    ["Dark Metro", { dark: true,  metro: true,                               }],
    ["Inverted", {                                                         }],
    ["Inverted Metro", {              metro: true,                               }],
    ["AMOLED", { dark: true,                                             }],
    ["AMOLED Metro", { dark: true,  metro: true,                               }],
    ["S1", {                           animated: true, secret: true, }],
    ["S2", {                                           secret: true, }],
    ["S3", {                                           secret: true, }],
    ["S4", {                                           secret: true, }],
    ["S5", {                                           secret: true, }],
    ["S6", { dark: true,               animated: true, secret: true, }],
    ["S7", {              metro: true,                 secret: true, }],
    ["S8", {              metro: true,                 secret: true, }],
    ["S9", {                                           secret: true, }],
    ["S10", { dark: true,  metro: true, animated: true, secret: true, }],
    ["S11", { dark: true,               animated: true, secret: true, }],
    ["S12", {                                           secret: true, }],
    /* eslint-enable no-multi-spaces */
];

function secretThemeIndex(name) {
  const secretThemes = [
    "ef853879b60fa6755d9599fd756c94d112f987c0cd596abf48b08f33af5ff537",
    "078570d37e6ffbf06e079e07c3c7987814e03436d00a17230ef5f24b1cb93290",
    "a3d64c3d1e1749b60b2b3dba10ed5ae9425300e9600ca05bcbafe4df6c69941f",
    "530fac71cc0b151b24d966493a6f4a0817921b37e4d3e593439e624c214ab2b2",
    "cb72e4a679254df5f99110dc7a93924628b916d2e069e3ad206db92068cb0883",
    "c8fac64da08d674123c32c936b14115ab384fe556fd24e431eb184a8dde21137",
    "da3b3c152083f0c70245f104f06331497b97b52ac80edec05e26a33ee704cae7",
    "1bbc0800145e72dfea5bfb218eba824c52510488b3a05ee88feaaa6683322d19",
    "dba8336cd3224649d07952b00045a6ec3c8df277aa8a0a0e3e7c2aaa77f1fbb9",
    "73de8a7f9efa1cbffc80a8effc9891a799127cd204b3a8b023bea8f513ed4753",
    "f3a71114261b4af6517a53f89bf0c6b56bb81b6f0e931d0e0d71249eb196628c",
    "1248689171faaa0abb68279199a8d2eb232dba10d2dacb79a705f680b6862c0e",
  ];
  const sha = sha512_256(name.toUpperCase());
  return secretThemes.indexOf(sha);
}

function matchesTheme(theme, name) {
  return theme.match(/^S[0-9]*/u)[0] === name;
}

function isAvailable(name, isSecret) {
  if (!isSecret) return true;
  return player.secretUnlocks.themes.some(theme => matchesTheme(theme, name));
}

export const ThemeUnlocks = {
  secretThemeIndex,
  isAvailable,
  availableNames() {
    return themeCatalog.filter(([name, settings]) => isAvailable(name, settings.secret)).map(([name]) => name);
  },
  unlockedDisplayName(name) {
    return player.secretUnlocks.themes.find(theme => matchesTheme(theme, name)).replace(/^S[0-9]*/u, "");
  },
  register(name) {
    const index = secretThemeIndex(name);
    if (index === -1) return null;
    const prefix = `S${index + 1}`;
    const fullName = prefix + name.capitalize();
    const isAlreadyUnlocked = player.secretUnlocks.themes.has(fullName);
    player.secretUnlocks.themes.add(fullName);
    return { prefix, isAlreadyUnlocked };
  }
};
