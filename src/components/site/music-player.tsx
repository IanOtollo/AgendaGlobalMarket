"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Music2, VolumeX } from "lucide-react";

const TRACKS = ["/audio/music-2.mp3", "/audio/music-3.mp3", "/audio/music-1.mp3"]; // the site opens with music-2
const KEY = "agm-music"; // "off" once a visitor has switched the music off
const VOLUME = 0.25;
const FIRST_GESTURES = ["pointerdown", "pointerup", "click", "keydown", "touchend"] as const;

/**
 * Background music. Browsers never allow sound before the visitor has touched the page, so it starts softly on the first tap,
 * click or key press (no permission prompt exists), plays the three tracks one after another on a loop, and stays on across pages.
 * A small button switches it off or on; the choice is remembered. Nothing is downloaded until the music is about to play.
 */
export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const idx = useRef(0);
  const resume = useRef(false); // was playing when the visitor left the page
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);

  const play = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (!a.src) a.src = TRACKS[idx.current];
    a.volume = VOLUME;
    a.play().then(() => setOn(true)).catch(() => setOn(false));
  }, []);

  useEffect(() => {
    const a = new Audio();
    a.preload = "none";
    a.addEventListener("ended", () => { idx.current = (idx.current + 1) % TRACKS.length; a.src = TRACKS[idx.current]; a.play().catch(() => setOn(false)); });
    audio.current = a;
    setReady(true);

    let off = false;
    try { off = localStorage.getItem(KEY) === "off"; } catch { /* private mode: music simply starts each visit */ }
    setMuted(off);


    const start = (e?: Event) => {
      if (e && (e.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) return; // the button handles itself
      FIRST_GESTURES.forEach((g) => window.removeEventListener(g, start)); play();
    };
    if (!off) {
      FIRST_GESTURES.forEach((g) => window.addEventListener(g, start, { passive: true }));
      // Try straight away: allowed when the browser already trusts the site (returning visitors); otherwise the first tap does it.
      a.volume = VOLUME; a.src = TRACKS[0];
      a.play().then(() => { FIRST_GESTURES.forEach((g) => window.removeEventListener(g, start)); setOn(true); }).catch(() => { a.removeAttribute("src"); a.load(); });
    }
    // The music belongs to the visitor being on the site: it stops the moment the tab is switched away from, the window is minimised
    // or the browser is left, and carries on only when they come back.
    const leave = () => { if (!a.paused) { resume.current = true; a.pause(); } };
    const back = () => { if (resume.current) { resume.current = false; a.play().catch(() => setOn(false)); } };
    const onVisibility = () => (document.visibilityState === "hidden" ? leave() : back());
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility); window.removeEventListener("pagehide", leave);
      FIRST_GESTURES.forEach((g) => window.removeEventListener(g, start)); a.pause(); a.src = "";
    };
  }, [play]);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (on) {
      resume.current = false; a.pause(); setOn(false); setMuted(true);
      try { localStorage.setItem(KEY, "off"); } catch { /* ignore */ }
    } else {
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      setMuted(false); play();
    }
  }

  if (!ready) return null;
  return (
    <button type="button" data-music-toggle onClick={toggle} aria-pressed={on} aria-label={on ? "Turn background music off" : "Turn background music on"}
      className="fixed bottom-4 left-4 z-40 flex h-12 w-12 items-center overflow-hidden rounded-full border-2 border-brand bg-inverse text-inverse-foreground shadow-lg transition-[width,filter] duration-300 ease-out hover:w-36 hover:brightness-110 focus-visible:w-36 sm:bottom-6 sm:left-6">
      <span className="flex h-full w-11 shrink-0 items-center justify-center">
        {on ? (
          <span aria-hidden className="flex h-5 w-5 items-end justify-between">
            <span className="h-5 w-1 origin-bottom animate-[eq_1.5s_ease-in-out_infinite] rounded-full bg-brand" />
            <span className="h-5 w-1 origin-bottom animate-[eq_1.5s_ease-in-out_0.5s_infinite] rounded-full bg-brand" />
            <span className="h-5 w-1 origin-bottom animate-[eq_1.5s_ease-in-out_1s_infinite] rounded-full bg-brand" />
          </span>
        ) : muted ? <VolumeX className="h-5 w-5 text-brand" aria-hidden /> : (
          <span className="relative flex h-5 w-5 items-center justify-center">
            <span aria-hidden className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand/60" />
            <Music2 className="relative h-5 w-5 text-brand" aria-hidden />
          </span>
        )}
      </span>
      <span aria-hidden className="whitespace-nowrap pr-4 text-sm font-semibold">{on ? "Music On" : "Music Off"}</span>
    </button>
  );
}
