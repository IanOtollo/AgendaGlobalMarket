import { SiteProviders } from "@/components/site/providers";
import { ContactBar } from "@/components/site/contact-bar";
import { StickyChrome } from "@/components/site/sticky-chrome";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { ScrollToTop } from "@/components/site/scroll-to-top";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { MusicPlayer } from "@/components/site/music-player";
import { Analytics } from "@/components/site/analytics";
import { SPLASH_GUARD, SplashScreen } from "@/components/site/splash-screen";
import { getPublicPros, getPublicSettings } from "@/server/public";

export const revalidate = 30; // rebuilt in the background at most this often, so traffic is served from cache

// Shared chrome for every public page. Data comes from the public read model only.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const pros = await getPublicPros();
  const settings = await getPublicSettings();
  return (
    <SiteProviders pros={pros} settings={settings}>
      <script dangerouslySetInnerHTML={{ __html: SPLASH_GUARD }} />
      <SplashScreen />
      <div className="site flex min-h-screen flex-col bg-background text-foreground">
        <a href="#main" className="sr-only z-[80] rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        <StickyChrome>
          <ContactBar />
          <SiteHeader />
        </StickyChrome>
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter phone={settings.adminPhone} trades={settings.trades} />
        <ScrollToTop />
        <WhatsAppFloat phone={settings.adminPhone} />
        <MusicPlayer />
      </div>
      <Analytics />
    </SiteProviders>
  );
}
