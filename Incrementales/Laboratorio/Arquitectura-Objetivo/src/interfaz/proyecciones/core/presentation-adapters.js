import { NavigationPresentation, TextPresentation, PrestigePresentation, EventPresentation, AutobuyerNotificationPresentation, VisualNotificationPresentation, ModalPresentation } from "@/motor/comandos/core/presentation-ports.js";
import wordShift from "./word-shift.js";
import zalgo from "./celestials/pelle/zalgo.js";
import FullScreenAnimationHandler from "./full-screen-animation-handler.js";

TextPresentation.register({
  wordCycle: (...args) => wordShift.wordCycle(...args),
  randomCrossWords: (...args) => wordShift.randomCrossWords(...args),
  distort: (...args) => zalgo(...args),
  format: (...args) => format(...args),
  formatInt: (...args) => formatInt(...args),
  formatX: (...args) => formatX(...args),
  formatPercents: (...args) => formatPercents(...args),
  formatRarity: (...args) => formatRarity(...args),
  formatPow: (...args) => formatPow(...args),
  quantify: (...args) => quantify(...args),
  quantifyInt: (...args) => quantifyInt(...args),
  // Live UI initialization matters: do not substitute the persisted notation option.
  isEmojiNotation: () => Notations.current === Notation.emoji,
  restoreNotation: () => Notations.all.find(n => n.name === player.options.notation).setAsCurrent()
});

const animations = {
  bigCrunch: ["a-implode", 2],
  dilate: ["a-dilate", 2],
  undilate: ["a-undilate", 2],
  eternity: ["a-eternify", 3]
};
PrestigePresentation.register({
  isDisplaying: () => FullScreenAnimationHandler.isDisplaying,
  play(kind) {
    const animation = animations[kind];
    if (!animation) throw new Error("Unknown prestige animation");
    FullScreenAnimationHandler.display(...animation);
  },
  // These are synchronous prestige lifecycle effects; their authorities remain the existing providers.
  unlockCompletionCosmetic: () => GlyphAppearanceHandler.unlockSet(),
  restoreViewOptions() {
    ui.view.newUI = player.options.newUI;
    ui.view.news = player.options.news.enabled;
  },
  restoreTheme: () => Themes.find(Theme.currentName()).set(),
  refreshPerkColors: () => PerkNetwork.updatePerkColor(),
  // The palette and live theme/background lookups belong to presentation. Unlock guards remain in GlyphAlteration.
  glyphAlterationBaseColor(kind, isDark = Theme.current().isDark()) {
    switch (kind) {
      case "addition": return isDark ? "#CCCCCC" : "black";
      case "empowerment": return isDark ? "#EEEE30" : "#C6C610";
      case "boost": return isDark ? "#60DDDD" : "#28BDBD";
      default: throw new Error("Unknown glyph alteration color");
    }
  },
  isDarkGlyphBackground: type => CosmeticGlyphTypes[type].currentColor.bg === "black",
  applyRealityTheme() {
    if (Theme.current().isDark()) document.getElementById("realityanimbg").style.filter = "invert(1)";
    else document.getElementById("realityanimbg").style.filter = "";
  }
});

// Resolve the live UI authority only when called, after global composition.
EventPresentation.register({
  dispatch: (event, args) => GameUI.dispatch(event, args),
  requestUpdate: () => GameUI.update()
});

// Keep the two live authority lookups and their ordering; never defer presentation effects here.
AutobuyerNotificationPresentation.register({
  refresh() {
    this.clear("newAutobuyer");
    this.trigger("newAutobuyer");
  },
  trigger: key => TabNotification[key].tryTrigger(),
  clear: key => TabNotification[key].clearTrigger()
});

// Resolve the live notification receiver at invocation; forward exactly the supplied arguments.
VisualNotificationPresentation.register({
  error: (...args) => GameUI.notify.error(...args),
  success: (...args) => GameUI.notify.success(...args),
  reality: (...args) => GameUI.notify.reality(...args),
  infinity: (...args) => GameUI.notify.infinity(...args),
  blackHole: (...args) => GameUI.notify.blackHole(...args),
  strike: (...args) => GameUI.notify.strike(...args),
  automator: (...args) => GameUI.notify.automator(...args)
});

// Resolve the live modal instance at call time and retain its receiver and arguments.
ModalPresentation.register({
  show: (kind, ...args) => Modal[kind].show(...args),
  hideAll: () => Modal.hideAll(),
  isOpen: kind => Modal[kind].isOpen
});

// Resolve the live receiver on every call. Keep legacy strictness, including error propagation.
NavigationPresentation.register({
  show: (tab, subtab, ...args) => Tab[tab][subtab].show(...args),
  isOpen: (tab, subtab) => Tab[tab][subtab].isOpen,
  isCurrentHidden: () => Tabs.current.isHidden || Tabs.current._currentSubtab.isHidden,
  recoverPermanentlyHidden() {
    if (Tabs.current.isPermanentlyHidden) {
      const tab = Tabs.all.reverse().find(t => !t.isPermanentlyHidden && t.id !== 10);
      if (tab) tab.show(true);
      else [...Tab.dimensions.subtabs].reverse().find(t => !t.isPermanentlyHidden).show(true);
    }

    if (Tabs.current.subtabs.find(t => t.isOpen).isPermanentlyHidden) {
      [...Tab.dimensions.subtabs].reverse().find(t => !t.isPermanentlyHidden).show(true);
    }
  }
});
