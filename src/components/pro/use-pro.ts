"use client";
import { useCallback, useEffect, useState } from "react";
import type { ProView } from "@/server/pro"; // type only: nothing from the server is bundled
import type { ProProfile } from "@/server/pro-profile";

// The pro's own jobs. Refreshes every minute and whenever the tab is shown again. A 401 means the session ended
// (or the office switched the login off), so go back to sign in.
export function useProJobs() {
  const [data, setData] = useState<ProView | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/pro/jobs", { cache: "no-store" });
      if (r.status === 401) { window.location.assign("/login"); return; }
      if (!r.ok) throw new Error();
      setData(await r.json()); setError("");
    } catch { setError("Could not load your jobs. Check your connection."); }
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    const vis = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [load]);
  return { data, error, reload: load };
}

export async function proAct(id: string, body: Record<string, unknown>): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const r = await fetch(`/api/pro/jobs/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.status === 401) { window.location.assign("/login"); return { ok: false, error: "Signed out" }; }
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true } : { ok: false, error: typeof j.error === "string" ? j.error : "Could not save. Try again." };
  } catch { return { ok: false, error: "Could not reach the server. Check your connection." }; }
}

// The pro's own profile, rating and reviews.
export function useProProfile() {
  const [profile, setProfile] = useState<ProProfile | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/pro/profile", { cache: "no-store" });
      if (r.status === 401) { window.location.assign("/login"); return; }
      if (!r.ok) throw new Error();
      setProfile(await r.json()); setError("");
    } catch { setError("Could not load your profile. Check your connection."); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { profile, setProfile, error, reload: load };
}
