"use client";
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useConfirm } from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import { VETTING_CHECKS } from "@/lib/team";
import { fmtDate, today } from "@/lib/utils";
import type { Provider, Verification } from "@/lib/types";

const LABEL = { pending: "Awaiting verification", verified: "Verified", suspended: "Verification suspended" } as const;

/**
 * The office's approval step. Tick what you actually checked, then verify. Only a verified pro is listed on the public website
 * (and the profile shows exactly the checks ticked here). Suspending removes them from the website at once.
 */
export function VerificationPanel({ p }: { p: Provider }) {
  const { updateProvider } = useStore();
  const confirm = useConfirm();
  const toast = useToast();
  const v: Verification = p.verification ?? { status: "pending" };
  const [checks, setChecks] = useState<string[]>(v.checks ?? []);
  const [note, setNote] = useState(v.note ?? "");
  const dirty = JSON.stringify([...checks].sort()) !== JSON.stringify([...(v.checks ?? [])].sort()) || note !== (v.note ?? "");
  const save = (next: Verification, msg: string) => { updateProvider(p.id, { verification: next }); toast("success", msg, p.name); };

  return (
    <section className="space-y-3 rounded-lg border border-border/60 p-4" aria-labelledby={`ver-${p.id}`}>
      <div className="flex items-start justify-between gap-3">
        <h3 id={`ver-${p.id}`} className="flex items-center gap-2 text-sm font-semibold"><BadgeCheck className="h-4 w-4" aria-hidden />Verification</h3>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${v.status === "verified" ? "bg-success/10 text-success-text" : v.status === "suspended" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning-text"}`}>{LABEL[v.status]}</span>
      </div>
      <p className="text-xs text-muted-foreground">
        {v.status === "verified" ? `Verified${v.on ? ` on ${fmtDate(v.on)}` : ""}. Listed on the website when switched on below.` : "Not shown on the public website until verified."}
      </p>
      <fieldset className="space-y-2">
        <legend className="sr-only">What was checked</legend>
        {VETTING_CHECKS.map((c) => (
          <label key={c} className="flex min-h-9 items-center gap-3 text-sm">
            <input type="checkbox" className="h-4 w-4" checked={checks.includes(c)} onChange={(e) => setChecks((x) => (e.target.checked ? [...x, c] : x.filter((y) => y !== c)))} />{c}
          </label>
        ))}
      </fieldset>
      <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Private note (optional), for example licence number" maxLength={200} aria-label="Private verification note" />
      <div className="flex flex-wrap gap-2">
        {v.status !== "verified" && (
          <Button size="sm" disabled={checks.length === 0} onClick={async () => {
            if (!(await confirm({ title: `Verify ${p.name}?`, body: "They will be listed on the public website as verified, showing the checks you ticked.", confirmLabel: "Verify" }))) return;
            save({ status: "verified", on: today(), checks, ...(note.trim() ? { note: note.trim() } : {}) }, "Verified");
          }}>Verify</Button>
        )}
        {v.status === "verified" && dirty && <Button size="sm" onClick={() => save({ ...v, checks, ...(note.trim() ? { note: note.trim() } : { note: undefined }) }, "Verification updated")} disabled={checks.length === 0}>Save changes</Button>}
        {v.status === "verified" && (
          <Button size="sm" variant="secondary" onClick={async () => {
            if (!(await confirm({ title: `Suspend ${p.name}'s verification?`, body: "They disappear from the public website straight away. You can verify them again later.", confirmLabel: "Suspend", danger: true }))) return;
            save({ ...v, status: "suspended" }, "Verification suspended");
          }}>Suspend</Button>
        )}
        {v.status === "suspended" && <Button size="sm" variant="secondary" onClick={() => save({ ...v, status: "pending" }, "Back to awaiting verification")}>Reopen vetting</Button>}
      </div>
      {v.status !== "verified" && checks.length === 0 && <p className="text-xs text-muted-foreground">Tick at least one check to verify.</p>}
    </section>
  );
}
