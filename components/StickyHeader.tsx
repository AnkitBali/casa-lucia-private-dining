"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
const isScrolled = () => window.scrollY > 24;

/**
 * Fixed site header. Transparent over the hero photo, then a solid, blurred
 * bar once the page scrolls. The nav itself is server-rendered and passed in
 * as children; this wrapper only flips data-scrolled, which the children
 * style with Tailwind's group-data-[scrolled=true]: variant.
 */
export default function StickyHeader({ children }: { children: React.ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, isScrolled, () => false);
  return (
    <div
      data-scrolled={scrolled}
      className="group fixed inset-x-0 top-0 z-40 text-cream transition-[background-color,box-shadow,backdrop-filter] duration-300 data-[scrolled=true]:bg-charcoal/90 data-[scrolled=true]:shadow-lg data-[scrolled=true]:shadow-black/20 data-[scrolled=true]:backdrop-blur-md"
    >
      {children}
    </div>
  );
}
