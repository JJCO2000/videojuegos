// Presentation contract only; mechanics never register UI implementations.
const callbacks = new Map();
export function registerDomainPresentation(entries) {
  const pending = Object.entries(entries).map(([id, entry]) => {
    const keys = Object.keys(entry);
    if (keys.length !== 1) throw new Error("Invalid presentation entry: " + id);
    const descriptor = Object.getOwnPropertyDescriptor(entry, keys[0]);
    const callback = descriptor.get || descriptor.value;
    if (typeof callback !== "function" || callbacks.has(id)) throw new Error("Invalid or duplicate presentation: " + id);
    return [id, callback];
  });
  for (const [id, callback] of pending) callbacks.set(id, callback);
}

export function domainPresentation(id) {
  const callback = callbacks.get(id);
  if (!callback) throw new Error("Unregistered domain presentation: " + id);
  return callback;
}
