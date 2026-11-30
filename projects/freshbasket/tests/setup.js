import { webcrypto } from "node:crypto";
Object.defineProperty(globalThis, "crypto", {
  value: webcrypto,
  configurable: true,
});
function memoryStorage() {
  const store = new Map();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => store.set(String(k), String(v)),
    removeItem: (k) => store.delete(String(k)),
    key: (i) => Array.from(store.keys())[i] ?? null,
  };
}
for (const name of ["localStorage", "sessionStorage"]) {
  if (typeof globalThis[name]?.getItem !== "function") {
    const s = memoryStorage();
    Object.defineProperty(globalThis, name, { value: s, configurable: true });
    Object.defineProperty(window, name, { value: s, configurable: true });
  }
}
window.scrollTo = () => {};
window.matchMedia = () => ({
  matches: false,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
});
