"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { track } from "@/lib/analytics";
import { digits } from "@/lib/utils";

const SHOW_AFTER = 480; // the same distance after which the back-to-top button appears

/** True once the page has been scrolled past `px`. Its own listener, so it never depends on another component. */
function useScrolledPast(px: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const on = () => setPast(window.scrollY > px);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [px]);
  return past;
}

// The official WhatsApp glyph (speech bubble with a phone), 24 x 24.
const GLYPH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

/**
 * A round WhatsApp button: the official WhatsApp logo, same size as the back-to-top button and sitting just above it (it drops into
 * that button's place until it appears). It opens WhatsApp to the one office number with a message ready; with no number set yet it
 * still opens WhatsApp and the person picks the contact. On a professional's page it is hidden on phones, which have their own bar.
 */
export function WhatsAppFloat({ phone = "" }: { phone?: string }) {
  const path = usePathname() ?? "";
  const reduce = useReducedMotion();
  const lifted = useScrolledPast(SHOW_AFTER);
  const text = encodeURIComponent("Hi, I'd like help with my property.");
  const href = phone ? `https://wa.me/${digits(phone)}?text=${text}` : `https://wa.me/?text=${text}`;

  return (
    <motion.a
      href={href} target="_blank" rel="noreferrer noopener" aria-label="WhatsApp us"
      onClick={() => track("whatsapp_clicked", { from: "floating" })}
      initial={false} animate={{ y: lifted ? 0 : 76 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
      whileHover={reduce ? undefined : { scale: 1.08 }} whileTap={reduce ? undefined : { scale: 0.94 }}
      className={`fixed bottom-24 right-4 sm:bottom-[6.75rem] sm:right-8 z-30 h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-hover ring-1 ring-black/10 print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${path.startsWith("/professionals/") ? "hidden lg:flex" : "flex"}`}
    >
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden><path d={GLYPH} /></svg>
    </motion.a>
  );
}
