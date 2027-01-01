// Presentation contracts owned by the application, implemented at the UI boundary.
// A single registration is required before use; no silent fallback or duplicated animation state.
function createPort(name, methods) {
  let adapter;
  return {
    register(implementation) {
      if (adapter) throw new Error(`${name} already registered`);
      if (!methods.every(method => typeof implementation[method] === "function")) {
        throw new Error(`Invalid ${name} adapter`);
      }
      adapter = implementation;
    },
    call(method, ...args) {
      if (!adapter) throw new Error(`${name} not registered`);
      if (!methods.includes(method)) throw new Error(`Unknown ${name} operation`);
      return adapter[method](...args);
    }
  };
}

const text = createPort("TextPresentation", ["wordCycle", "randomCrossWords", "distort", "format", "formatInt", "formatX", "formatPercents", "formatRarity", "formatPow", "quantify", "quantifyInt", "isEmojiNotation", "restoreNotation"]);
const quotes = createPort("QuotePresentation", ["createLine", "present", "clearAll"]);
const transitions = createPort("PrestigePresentation", ["isDisplaying", "play", "unlockCompletionCosmetic", "restoreViewOptions", "restoreTheme", "refreshPerkColors", "applyRealityTheme", "glyphAlterationBaseColor", "isDarkGlyphBackground"]);

export const TextPresentation = {
  register: implementation => text.register(implementation),
  wordCycle: (...args) => text.call("wordCycle", ...args),
  randomCrossWords: (...args) => text.call("randomCrossWords", ...args),
  distort: (...args) => text.call("distort", ...args),
  format: (...args) => text.call("format", ...args),
  formatInt: (...args) => text.call("formatInt", ...args),
  formatX: (...args) => text.call("formatX", ...args),
  formatPercents: (...args) => text.call("formatPercents", ...args),
  formatRarity: (...args) => text.call("formatRarity", ...args),
  formatPow: (...args) => text.call("formatPow", ...args),
  quantify: (...args) => text.call("quantify", ...args),
  quantifyInt: (...args) => text.call("quantifyInt", ...args),
  isEmojiNotation: () => text.call("isEmojiNotation"),
  restoreNotation: () => text.call("restoreNotation")
};

export const QuotePresentation = {
  register: implementation => quotes.register(implementation),
  createLine: (...args) => quotes.call("createLine", ...args),
  present: quote => quotes.call("present", quote),
  clearAll: () => quotes.call("clearAll")
};

export const PrestigePresentation = {
  register: implementation => transitions.register(implementation),
  get isDisplaying() { return transitions.call("isDisplaying"); },
  play: kind => transitions.call("play", kind),
  unlockCompletionCosmetic: () => transitions.call("unlockCompletionCosmetic"),
  restoreViewOptions: () => transitions.call("restoreViewOptions"),
  restoreTheme: () => transitions.call("restoreTheme"),
  refreshPerkColors: () => transitions.call("refreshPerkColors"),
  applyRealityTheme: () => transitions.call("applyRealityTheme"),
  glyphAlterationBaseColor: (kind, isDark) => transitions.call("glyphAlterationBaseColor", kind, isDark),
  isDarkGlyphBackground: type => transitions.call("isDarkGlyphBackground", type)
};

// Forward presentation effects to the existing UI queue; no queue or player state is owned here.
const events = createPort("EventPresentation", ["dispatch", "requestUpdate"]);
export const EventPresentation = Object.freeze({
  register: implementation => events.register(implementation),
  dispatch: (event, args) => events.call("dispatch", event, args),
  requestUpdate: () => events.call("requestUpdate")
});

// Synchronous notification boundary: it owns neither the trigger nor the economic state.
const autobuyerNotification = createPort("AutobuyerNotificationPresentation", ["refresh", "trigger", "clear"]);
export const AutobuyerNotificationPresentation = Object.freeze({
  register: implementation => autobuyerNotification.register(implementation),
  refresh: () => autobuyerNotification.call("refresh"),
  trigger: key => autobuyerNotification.call("trigger", key),
  clear: key => autobuyerNotification.call("clear", key)
});
// General name for the same registered boundary; preserve the historical currency consumer.
export const TabNotificationPresentation = AutobuyerNotificationPresentation;

// Synchronous DOM notification boundary; delivery, duration and state stay with the existing provider.
const visualNotification = createPort("VisualNotificationPresentation", ["error", "success", "reality", "infinity", "blackHole", "strike", "automator"]);
export const VisualNotificationPresentation = Object.freeze({
  register: implementation => visualNotification.register(implementation),
  error: (...args) => visualNotification.call("error", ...args),
  success: (...args) => visualNotification.call("success", ...args),
  reality: (...args) => visualNotification.call("reality", ...args),
  infinity: (...args) => visualNotification.call("infinity", ...args),
  blackHole: (...args) => visualNotification.call("blackHole", ...args),
  strike: (...args) => visualNotification.call("strike", ...args),
  automator: (...args) => visualNotification.call("automator", ...args)
});

// Modal display only: the existing UI owns queue, priority, lifecycle and player decisions.
const modal = createPort("ModalPresentation", ["show", "hideAll", "isOpen"]);
export const ModalPresentation = Object.freeze({
  register: implementation => modal.register(implementation),
  show: (kind, ...args) => modal.call("show", kind, ...args),
  hideAll: () => modal.call("hideAll"),
  isOpen: kind => modal.call("isOpen", kind)
});

// Synchronous navigation only; the UI retains its live tab objects and ordering.
const navigation = createPort("NavigationPresentation", ["show", "isOpen", "isCurrentHidden", "recoverPermanentlyHidden"]);
export const NavigationPresentation = Object.freeze({
  register: implementation => navigation.register(implementation),
  show: (tab, subtab, ...args) => navigation.call("show", tab, subtab, ...args),
  isOpen: (tab, subtab) => navigation.call("isOpen", tab, subtab),
  isCurrentHidden: () => navigation.call("isCurrentHidden"),
  recoverPermanentlyHidden: () => navigation.call("recoverPermanentlyHidden")
});
