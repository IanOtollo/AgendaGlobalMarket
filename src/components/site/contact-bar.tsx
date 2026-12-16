import { MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/lib/config";
import { display } from "@/lib/contact";
import { digits } from "@/lib/utils";

/** A slim strip above the header on every public page: both office lines to call, and WhatsApp. Visible without scrolling or opening a menu. */
export function ContactBar() {
  const [a, b] = BRAND.phones;
  const wa = `https://wa.me/${digits(a.number)}?text=${encodeURIComponent("Hi, I'd like help with my property.")}`;
  const link = "inline-flex min-h-9 items-center gap-1 whitespace-nowrap font-semibold hover:underline";
  return (
    <div className="on-dark print:hidden bg-inverse text-inverse-foreground">
      <div className="mx-auto flex w-full max-w-site flex-wrap items-center justify-center gap-x-3 gap-y-0 px-3 text-[13px] sm:justify-end sm:gap-x-5 sm:px-8 sm:text-sm">
        <a href={`tel:${a.number}`} className={link}><Phone className="h-3.5 w-3.5 text-brand" aria-hidden />{display(a.number)}<span className="sr-only"> ({a.label})</span></a>
        <a href={`tel:${b.number}`} className={link}><Phone className="h-3.5 w-3.5 text-brand" aria-hidden />{display(b.number)}<span className="sr-only"> ({b.label})</span></a>
        <a href={wa} target="_blank" rel="noreferrer noopener" className={link}><MessageCircle className="h-3.5 w-3.5 text-brand" aria-hidden />WhatsApp<span className="hidden sm:inline">&nbsp;us</span></a>
      </div>
    </div>
  );
}
