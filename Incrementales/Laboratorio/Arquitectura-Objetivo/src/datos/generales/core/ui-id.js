export const UIID = (function() {
  let id = 0;
  return { next: () => id++ };
}());
