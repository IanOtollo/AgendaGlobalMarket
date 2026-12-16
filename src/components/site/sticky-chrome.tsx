"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Holds the call/WhatsApp strip and the header together at the top of the screen. Scrolling down tucks the strip away so it never eats
 * space; the slightest scroll up brings it back. It moves by changing the sticky offset (no transform), so fixed menus inside still work.
 */
export function StickyChrome({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hide, setHide] = useState(0); // px of the strip currently tucked away
  useEffect(() => {
    let last = window.scrollY, ticking = false;
    const bar = () => (ref.current?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
    const run = () => {
      const y = Math.max(0, window.scrollY), dy = y - last;
      if (y < 8) setHide(0);
      else if (dy > 4 && y > bar()) setHide(bar());
      else if (dy < -2) setHide(0);
      if (Math.abs(dy) > 2) last = y;
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div ref={ref} style={{ top: -hide }} className="sticky z-50 transition-[top] duration-300 ease-ui print:static">{children}</div>;
}
