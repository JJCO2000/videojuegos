import { FunctionalPresentation } from "@/motor/comandos/core/functional-presentation.js";
import { GlyphSidebarSelection } from "@/motor/estado/core/glyph-sidebar-selection.js";

// Resolve the existing UI authorities at call time, after legacy composition, not during registration.
FunctionalPresentation.register({
  effectiveNotationIsPainful: () => Notations.current.isPainful,
  statisticsAreOpen: () => Tab.statistics.isOpen,
  requestGlyphWeightsPanel() {
    ui.view.tabs.reality.openGlyphWeights = true;
    Tab.reality.glyphs.show();
  },
  requestGlyphSidebarPanel(mode) { GlyphSidebarSelection.select(mode); }
});
