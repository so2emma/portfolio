import type { Metadata, Viewport } from "next";
import { Faculty_Glyphic } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const facultyGlyphic = Faculty_Glyphic({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://oso-emmanuel.vercel.app"),
  title: "Oso Emmanuel — Backend & Payments Infrastructure Engineer",
  description:
    "I write Java and PHP for systems that move money. Backend software engineer building payment switching and gateway infrastructure at NIBSS, previously eTranzact.",
  keywords: [
    "Emmanuel Oso",
    "Oso Emmanuel",
    "Backend Software Engineer",
    "Java",
    "Spring Boot",
    "PHP",
    "Laravel",
    "NIBSS",
    "eTranzact",
    "Payments Infrastructure",
    "API Gateway",
  ],
  authors: [{ name: "Emmanuel Oso" }],
  openGraph: {
    title: "Oso Emmanuel — Backend & Payments Infrastructure Engineer",
    description:
      "Backend software engineer building payment switching, reactive API gateways, and applied AI systems.",
    url: "https://oso-emmanuel.vercel.app",
    siteName: "Oso Emmanuel — Portfolio",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Oso Emmanuel — Backend & Payments Infrastructure Engineer",
    description:
      "Backend software engineer building payment switching, reactive API gateways, and applied AI systems.",
    creator: "@so2emma",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3EFE7" },
    { media: "(prefers-color-scheme: dark)", color: "#11100E" },
  ],
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('theme');var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={facultyGlyphic.variable}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preconnect"
          href="https://api.fontshare.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=gambetta@300,301,400,401,500,501,600,601&f[]=switzer@400,500,600&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
