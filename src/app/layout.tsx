import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import CartProvider from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import { storeConfig } from "@/config/store";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const theme = storeConfig.themeSettings;

const themeVars = {
  "--ivory": theme.warmIvory,
  "--white": theme.pureWhite,
  "--ink": theme.deepCharcoal,
  "--ink-soft": theme.softBlack,
  "--gold": theme.champagneGold,
  "--gold-muted": theme.mutedGold,
  "--stone": theme.stoneBeige,
  "--muted": theme.secondaryText,
  "--border": theme.subtleBorder,
} as CSSProperties;

export const metadata: Metadata = {
  metadataBase: new URL(storeConfig.siteUrl),
  title: {
    default: `${storeConfig.storeName} — ${storeConfig.tagline}`,
    template: `%s · ${storeConfig.storeName}`,
  },
  description: storeConfig.description,
  applicationName: storeConfig.storeName,
  keywords: [
    "luxury watches India",
    "multi-brand watch retailer",
    "premium timepieces",
    "watch boutique",
    "HOROLOG",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: storeConfig.storeName,
    title: `${storeConfig.storeName} — ${storeConfig.tagline}`,
    description: storeConfig.description,
    images: [
      {
        url: "/images/hero/photo/hero-poster.jpg",
        width: 1600,
        height: 1000,
        alt: "A concept mechanical watch with a fluted champagne-gold bezel, charcoal dial and steel bracelet on a dark studio background — HOROLOG.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${storeConfig.storeName} — ${storeConfig.tagline}`,
    description: storeConfig.description,
    images: ["/images/hero/photo/hero-poster.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#151515",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${cormorant.variable} ${manrope.variable}`}
      style={themeVars}
    >
      <body className="site-body">
        <CartProvider>
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          <Navigation />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
