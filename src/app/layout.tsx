import type { Metadata, Viewport } from "next";
// Self-hosted variable fonts (no download at build or run time). Jost is the primary typeface, Inter the fallback.
import "@fontsource-variable/jost";
import "@fontsource-variable/inter";
import "./globals.css";
import { BRAND } from "@/lib/config";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name}: Home maintenance and property care in Nairobi`, template: `%s · ${BRAND.name}` },
  description: "Professional home maintenance and property-care solutions in Nairobi: home maintenance and repairs, specialist cleaning and laundry, pest control and outdoor property care, from one trusted provider.",
  applicationName: BRAND.name,
  keywords: ["home maintenance and property care Nairobi", "home maintenance Nairobi", "plumber Nairobi", "electrician Nairobi", "fumigation Nairobi", "pest control Nairobi", "cleaning services Nairobi", "curtains and draping Nairobi", "upholstery repair Nairobi", "moving and storage Nairobi", "verified professionals Kenya", "home maintenance services Kenya"],
  authors: [{ name: BRAND.name }], creator: BRAND.name, publisher: BRAND.name, category: "Home services",
  alternates: { canonical: "/" },
  formatDetection: { telephone: true, email: true, address: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // What WhatsApp, Facebook and X show when the link is shared: the logo card (opengraph-image), this title, and this one line.
  openGraph: { siteName: BRAND.name, type: "website", locale: "en_KE", url: "/", title: BRAND.name, description: "Your property. Our responsibility. Done right." },
  twitter: { card: "summary_large_image", title: BRAND.name, description: "Your property. Our responsibility. Done right." },
};
export const viewport: Viewport = { themeColor: "#FFFFFF", colorScheme: "light" };

// No data provider here: public pages must never load the private store. The admin layout adds it.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-KE">
      <body>{children}</body>
    </html>
  );
}
