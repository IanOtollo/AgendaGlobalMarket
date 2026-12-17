"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export const SPLASH_MS = 3200;
const KEY = "agm-splash-at";
const AGAIN_AFTER_MS = 30 * 60 * 1000; // a visit after this long away sees the splash again
const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Runs before the page paints (rendered into the server HTML), so returning visitors never see a flash of it:
 * it marks <html> when the splash was seen less than 30 minutes ago and this is not a reload. Reloads (including hard refreshes)
 * and first visits always show it. The CSS rule for `data-splash="off"` is in globals.css.
 */
export const SPLASH_GUARD = `try{var t=+localStorage.getItem("${KEY}"),n=performance.getEntriesByType("navigation")[0];if(t&&Date.now()-t<${AGAIN_AFTER_MS}&&!(n&&n.type==="reload"))document.documentElement.setAttribute("data-splash","off")}catch(e){}`;

/** The opening screen: the logo, large and readable, with the brand line under it, for 3.2 seconds. */
export function SplashScreen() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (document.documentElement.getAttribute("data-splash") === "off") { setShow(false); return; }
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* private mode: it simply shows again next time */ }
    document.documentElement.classList.add("splash-lock");
    const t = setTimeout(() => setShow(false), SPLASH_MS);
    return () => { clearTimeout(t); document.documentElement.classList.remove("splash-lock"); };
  }, []);
  useEffect(() => { if (!show) document.documentElement.classList.remove("splash-lock"); }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div id="splash" role="status" aria-live="polite" key="splash"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-background px-6 text-center"
          initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.5, ease }}>
          <motion.div className="relative overflow-hidden" initial={reduce ? false : { opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, ease }}>
            {/* Shimmer: the logo rests dimmed and a band of full colour sweeps through it again and again while the page loads */}
            <Image src="/brand/logo.png" alt="One Agenda Global Market" width={780} height={638} priority className={reduce ? "h-auto w-[min(78vw,26rem)]" : "h-auto w-[min(78vw,26rem)] opacity-30"} />
            {!reduce && (
              <Image src="/brand/logo.png" alt="" aria-hidden width={780} height={638} priority
                className="pointer-events-none absolute inset-0 h-auto w-full animate-[sweep_1.6s_ease-in-out_infinite] [-webkit-mask-image:linear-gradient(105deg,transparent_30%,black_50%,transparent_70%)] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:260%_100%] [mask-image:linear-gradient(105deg,transparent_30%,black_50%,transparent_70%)] [mask-repeat:no-repeat] [mask-size:260%_100%]" />
            )}
          </motion.div>
          <motion.p className="max-w-[28ch] text-xl font-semibold leading-snug tracking-tight text-foreground sm:max-w-none sm:text-3xl"
            initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: reduce ? 0 : 0.5 }}>
            Your Home, Your Property, Our Responsibility
          </motion.p>
          <span aria-hidden className="block h-1 w-40 overflow-hidden rounded-full bg-muted sm:w-56">
            <motion.span className="block h-full origin-left rounded-full bg-brand" initial={{ scaleX: reduce ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduce ? 0 : SPLASH_MS / 1000, ease: "linear" }} />
          </span>
          <span className="sr-only">Loading One Agenda Global Market</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
