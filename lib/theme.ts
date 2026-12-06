// Shared by the server layout (head script) and the client ThemeProvider.
export const THEME_STORAGE_KEY = "casa-lucia-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Runs in <head> before first paint, so the page never flashes the wrong theme:
 * a saved choice wins, otherwise the device setting decides.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");var t=s==="light"||s==="dark"?s:(matchMedia("${DARK_QUERY}").matches?"dark":"light");document.documentElement.dataset.theme=t;}catch(e){}})();`;
