import { cn } from "@/lib/utils";

/**
 * The loading state for a whole page or screen: the real company logo, gently pulsing, with a thin moving bar under it.
 * (Screens whose layout is known show a skeleton of that layout instead; this is for the moments before there is a layout.)
 * `adaptive` swaps in the white-text logo when the public site is in dark mode. Announced to screen readers as "Loading".
 * Honours reduced motion.
 */
export function BrandLoader({ label = "Loading", full = true, adaptive = false, className }: { label?: string; full?: boolean; adaptive?: boolean; className?: string }) {
  const logo = "h-28 w-auto animate-pulse motion-reduce:animate-none sm:h-32";
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col items-center justify-center gap-6", full && "min-h-[100dvh]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.png" alt="" width={780} height={638} className={cn(logo, adaptive && "logo-on-light")} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {adaptive && <img src="/brand/logo-dark.png" alt="" width={780} height={638} className={cn(logo, "logo-on-dark")} />}
      <span aria-hidden className="relative block h-1 w-28 overflow-hidden rounded-full bg-muted">
        <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-brand motion-safe:animate-[loadbar_1.1s_ease-in-out_infinite] motion-reduce:w-full motion-reduce:opacity-60" />
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
