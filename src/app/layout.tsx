import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const display = localFont({
  src: [
    { path: "./fonts/newsreader-latin-standard-normal.woff2", style: "normal" },
    { path: "./fonts/newsreader-latin-standard-italic.woff2", style: "italic" },
  ],
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: true,
});

const body = localFont({
  src: "./fonts/commissioner-latin-wght-normal.woff2",
  variable: "--font-body",
  display: "swap",
});

const title = "Emmanuel Oso | Backend software engineer";
const description = "I write Java and PHP for systems that move money. Explore my payments work at NIBSS and eTranzact, open source projects and résumé.";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const origin = process.env.SITE_URL || (host && `https://${host}`);

export const metadata: Metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  title, description,
  authors: [{ name: "Emmanuel Oso" }],
  openGraph: { title, description, type: "website", locale: "en_NG" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#101a2d" },
  ],
};

const initTheme = `(function(){try{var s=localStorage.getItem('theme');document.documentElement.dataset.theme=(s==='light'||s==='dark')?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');}catch{}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initTheme }} /></head>
      <body><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
