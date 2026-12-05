export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "portfolio-theme";
export const THEME_EVENT_NAME = "portfolio-theme-change";

export const THEME_META_COLORS: Record<ThemeMode, string> = {
  light: "#FFFFFF",
  dark: "#08090A",
};

/**
 * Synchronous inline <head> script so initial HTML paint matches saved or OS theme
 * and sets `.js` + `.motion` flags without FOUC or hidden-text flashes.
 */
export const THEME_INIT_SCRIPT = `(function(){
  try {
    var root = document.documentElement;
    root.classList.add('js');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) root.classList.add('motion');
    var stored = window.localStorage.getItem('${THEME_STORAGE_KEY}');
    var resolved = (stored === 'light' || stored === 'dark')
      ? stored
      : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
  } catch (e) {}
})();`;

export function readDomTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.dataset.theme;
  if (attr === "dark" || attr === "light") return attr;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

export function getStoredTheme(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

/**
 * Applies theme tokens atomically on `<html>`, suppressing CSS color transitions
 * for a single paint frame so borders, cards, and text never smear mid-switch.
 */
export function applyThemeAtomic(next: ThemeMode, persist = true, suppress = true): void {
  if (typeof document === "undefined") return;

  let style: HTMLStyleElement | null = null;
  if (suppress) {
    style = document.createElement("style");
    style.setAttribute("data-theme-suppress", "1");
    style.textContent = "*,*::before,*::after{transition:none !important;}";
    document.head.appendChild(style);
  }

  const root = document.documentElement;
  root.dataset.theme = next;
  root.style.colorScheme = next;

  const metaThemeColors = document.querySelectorAll('meta[name="theme-color"]');
  metaThemeColors.forEach((meta) => {
    meta.setAttribute("content", THEME_META_COLORS[next]);
  });

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }

  window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT_NAME, { detail: next }));

  if (style) {
    void root.offsetHeight;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style?.remove();
      });
    });
  }
}

export function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === THEME_STORAGE_KEY) {
      const next = getStoredTheme();
      if (next && document.documentElement.dataset.theme !== next) {
        applyThemeAtomic(next, false);
      }
      callback();
    }
  };

  const onCustom = () => callback();
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onMedia = (event: MediaQueryListEvent) => {
    if (!getStoredTheme()) {
      applyThemeAtomic(event.matches ? "dark" : "light", false);
      callback();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT_NAME, onCustom);
  mq.addEventListener("change", onMedia);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT_NAME, onCustom);
    mq.removeEventListener("change", onMedia);
  };
}
