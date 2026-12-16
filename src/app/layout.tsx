import type { Metadata, Viewport } from "next";
// Self-hosted variable fonts (no download at build or run time). Jost is the primary typeface, Inter the fallback.
import "@fontsource-variable/jost";
import "@fontsource-variable/inter";
import "./globals.css";
import { BRAND } from "@/lib/config";
import { SITE_URL } from "@/lib/site-url";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name}: Property care management in Nairobi`, template: `%s · ${BRAND.name}` },
  description: "Property care management in Nairobi. Plumbing, electrical, cleaning, pest control, moving and more, by verified professionals, coordinated by one accountable office.",
  // What WhatsApp, Facebook and X show when the link is shared: the logo card (opengraph-image), this title, and this one line.
  openGraph: { siteName: BRAND.name, type: "website", locale: "en_KE", title: BRAND.name, description: "Your property. Our responsibility. Done right." },
  twitter: { card: "summary_large_image", title: BRAND.name, description: "Your property. Our responsibility. Done right." },
};
export const viewport: Viewport = { themeColor: "#FFFFFF", colorScheme: "light" };

// No data provider here: public pages must never load the private store. The admin layout adds it.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
