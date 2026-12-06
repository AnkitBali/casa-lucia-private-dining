"use client";

import { DARK_QUERY, THEME_STORAGE_KEY } from "@/lib/theme";
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
type Preference = Theme | "system";

type ThemeContextValue = {
  /** The theme on screen right now. */
  theme: Theme;
  /** What the visitor chose: an explicit theme, or "system" to follow the device. */
  preference: Preference;
  setPreference: (p: Preference) => void;
  toggle: () => void;
};

const STORAGE_KEY = THEME_STORAGE_KEY;
const CHANGE_EVENT = "casa-lucia-theme-change";
const media = DARK_QUERY;

// ---- Small external store: localStorage choice + the device setting ----

function readStored(): Preference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system"; // Storage blocked (private mode): just follow the device
  }
}

const systemTheme = (): Theme => (window.matchMedia(media).matches ? "dark" : "light");

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(media);
  mq.addEventListener("change", onChange); // device switches light/dark
  window.addEventListener("storage", onChange); // another tab changed the choice
  window.addEventListener(CHANGE_EVENT, onChange); // this tab changed the choice
  return () => {
    mq.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

// The server can't know the visitor's theme, so it renders "light"/"system";
// the head script has already painted the right colours, and React syncs after hydration.
const getPreference = () => readStored();
const getSystem = () => systemTheme();
const getServerPreference = (): Preference => "system";
const getServerSystem = (): Theme => "light";

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useSyncExternalStore(subscribe, getPreference, getServerPreference);
  const system = useSyncExternalStore(subscribe, getSystem, getServerSystem);
  const theme: Theme = preference === "system" ? system : preference;

  // Keep <html data-theme> in step when the device setting or the choice changes.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setPreference = useCallback((p: Preference) => {
    try {
      if (p === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, p);
    } catch {
      /* storage blocked: the choice lasts for this page view only */
    }
    document.documentElement.dataset.theme = p === "system" ? systemTheme() : p;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    // Flipping back to what the device wants clears the override, so the
    // page goes back to following the device automatically.
    setPreference(next === systemTheme() ? "system" : next);
  }, [theme, setPreference]);

  const value = useMemo(() => ({ theme, preference, setPreference, toggle }), [theme, preference, setPreference, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
