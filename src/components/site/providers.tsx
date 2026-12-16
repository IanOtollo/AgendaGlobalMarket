"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { registerAreas } from "@/lib/areas";
import { tradesOf } from "@/lib/trades";
import type { PublicPro, PublicSettings } from "@/lib/types";

/* ---------- Live public data (server-rendered first, then kept fresh by the public stream) ---------- */
type SiteData = { pros: PublicPro[]; settings: PublicSettings };
const DataCtx = createContext<SiteData | null>(null);
export const useSiteData = () => {
  const c = useContext(DataCtx);
  if (!c) throw new Error("SiteProviders missing");
  return c;
};

/** The trades from Settings, with slugs. Updates live when the admin edits them. */
export const useTrades = () => {
  const { settings } = useSiteData();
  return useMemo(() => tradesOf(settings), [settings]);
};

/* ---------- Header search visibility (the hero search hands over to a compact one in the header) ---------- */
const UiCtx = createContext<{ heroSearchVisible: boolean; setHeroSearchVisible: (v: boolean) => void } | null>(null);
export const useSiteUi = () => {
  const c = useContext(UiCtx);
  if (!c) throw new Error("SiteProviders missing");
  return c;
};

export function SiteProviders({ pros, settings, children }: SiteData & { children: ReactNode }) {
  const [data, setData] = useState<SiteData>({ pros, settings });
  registerAreas(data.settings.areas); // areas the admin added, available to every component below
  const [heroSearchVisible, setHeroSearchVisible] = useState(false);

  // Fresh data without a connection per visitor: ask again every minute while the tab is visible (the answer is cached
  // for 30 seconds, so many visitors cost the database almost nothing). The page itself arrives already up to date.
  useEffect(() => {
    let live = true;
    const pull = async () => {
      if (document.visibilityState !== "visible") return;
      try { const r = await fetch("/api/public/data"); if (r.ok && live) setData(await r.json()); } catch { /* keep what we have */ }
    };
    const timer = setInterval(pull, 60_000);
    const onVisible = () => { if (document.visibilityState === "visible") void pull(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, []);

  const ui = useMemo(() => ({ heroSearchVisible, setHeroSearchVisible }), [heroSearchVisible]);

  return (
    <DataCtx.Provider value={data}>
      <UiCtx.Provider value={ui}>{children}</UiCtx.Provider>
    </DataCtx.Provider>
  );
}
