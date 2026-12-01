import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

// Control borders use --border-strong (3.9:1) so fields are identifiable (WCAG 1.4.11); focus shows the global ring.
// A field must stand out from a white card: a tinted fill, a clear outline, a darker outline on hover, and on focus it turns
// white with a navy outline and a soft halo, so the one you are typing in is obvious.
export const controlBase = "w-full rounded-lg border-[1.5px] border-border-strong/70 bg-muted/60 px-4 py-3 text-sm text-foreground transition placeholder:text-muted-foreground/80 hover:border-foreground/50 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";
const base = controlBase;
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(base, p.className)} />;
export { Select } from "./select";
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={3} {...p} className={cn(base, p.className)} />;
// The label sits directly above its box in a darker, bolder weight, with an optional hint line under it.
export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-semibold text-foreground">{label}</span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      {children}
    </label>
  );
}
