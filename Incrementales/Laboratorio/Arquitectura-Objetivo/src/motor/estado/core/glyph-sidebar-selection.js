// Persisted selection only. Availability remains with the existing UI and purchase guards.
export const GlyphSidebarSelection = {
  get current() { return player.reality.showSidebarPanel; },
  select(mode) { player.reality.showSidebarPanel = mode; }
};
