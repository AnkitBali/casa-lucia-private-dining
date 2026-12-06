import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "@/components/ThemeProvider";
import { themeInitScript } from "@/lib/theme";
import { GTM_ID, SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Upright Fraunces is preloaded (headings are above the fold). No extra variable
// axes: opsz/SOFT more than doubled the file size and slowed the hero (LCP).
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});
// Italic is only used for accent words, so it is not preloaded and never
// competes with the hero image for bandwidth.
const frauncesItalic = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces-italic",
  display: "swap",
  style: "italic",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Casa Lucia Ristorante",
};

export const viewport: Viewport = {
  // "light dark" tells browsers we ship our own dark theme, so they don't apply forced dark mode on top.
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6efe4" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1714" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the head script sets data-theme before React hydrates.
    <html lang="en-AU" className={`${inter.variable} ${fraunces.variable} ${frauncesItalic.variable}`} suppressHydrationWarning>
      <head>
        {/* Plain inline script, run while the HTML is parsed: sets the theme before first paint (no flash).
            next/script's beforeInteractive queues it until Next's runtime boots, which is too late. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body>. */}
      <body className="min-h-dvh antialiased" suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
        {/* lazyOnload: GTM loads after the page is idle, so it never competes with LCP. */}
        <Script id="gtm" strategy="lazyOnload">{`
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
          var s = document.createElement('script');
          s.async = true;
          s.src = 'https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';
          document.head.appendChild(s);
        `}</Script>
      </body>
    </html>
  );
}
