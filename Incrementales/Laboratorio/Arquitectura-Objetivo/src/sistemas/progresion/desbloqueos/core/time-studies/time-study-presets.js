// Preset strings are saved separately from purchased Time Studies.
// Read snapshots contain the current persisted fields without exposing the live record.
function snapshot(preset) {
  return preset == null ? preset : { ...preset };
}

export const TimeStudyPresets = {
  get(id) {
    return snapshot(player.timestudy.presets[id]);
  },
  all() {
    return player.timestudy.presets.map(snapshot);
  },
  rename(id, input) {
    const name = input.slice(0, 4).trim();
    // Match the existing name rules for the manual rename command.
    // eslint-disable-next-line no-control-regex
    if (/[^\u0000-\u00ff]/u.test(name)) return null;
    if (player.timestudy.presets.some(preset => preset.name === name)) return null;
    player.timestudy.presets[id].name = name;
    return name;
  },
  setStudies(id, studies) {
    player.timestudy.presets[id].studies = studies;
  },
  clear(id) {
    const preset = player.timestudy.presets[id];
    preset.studies = "";
    preset.name = "";
  },
  // Called by the Automator after its import parser validates the slot and contents.
  replaceImported(id, name, studies) {
    player.timestudy.presets[id] = { name, studies };
  },
};
