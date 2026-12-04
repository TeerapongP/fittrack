
export const themeStorageKey = "fittrack.appearance";
const themeColors = { light: "#f0f7ff", dark: "#0b1324" };
type Theme = keyof typeof themeColors;

export const applyInitialTheme = `
  try {
    if (localStorage.getItem(${JSON.stringify(themeStorageKey)}) === "dark") {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {}
`;

const themeEvent = "fittrack:appearance";

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function defaultTheme(): Theme {
  return "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  syncThemeColor();
  window.dispatchEvent(new Event(themeEvent));
}

export function syncThemeColor() {
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    document.head.append(meta);
  }
  meta.setAttribute("content", themeColors[readTheme()]);
}

export function changeTheme(theme: Theme) {
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // The current tab can still switch themes when browser storage is unavailable.
  }
  applyTheme(theme);
}

export function subscribeTheme(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.storageArea === localStorage && (event.key === themeStorageKey || event.key === null)) {
      applyTheme(event.newValue === "dark" ? "dark" : "light");
    }
  }

  window.addEventListener(themeEvent, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(themeEvent, listener);
    window.removeEventListener("storage", onStorage);
  };
}
