"use client";

import { useTheme } from "./ThemeProvider";

/** Sun/moon button. Both icons are rendered; CSS shows the right one, so there is no hydration flicker. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className={`theme-toggle grid size-10 place-items-center rounded-full border border-cream/60 text-cream transition-colors hover:bg-cream hover:text-charcoal ${className}`}
    >
      <span className="sr-only theme-label-light">Switch to dark theme</span>
      <span className="sr-only theme-label-dark">Switch to light theme</span>
      {/* Moon: shown in light theme */}
      <svg className="theme-icon-light size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" strokeLinejoin="round" />
      </svg>
      {/* Sun: shown in dark theme */}
      <svg className="theme-icon-dark size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
      </svg>
    </button>
  );
}
