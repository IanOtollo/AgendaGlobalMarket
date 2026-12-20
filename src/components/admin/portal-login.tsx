"use client";
import { useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useConfirm } from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import type { Provider } from "@/lib/types";

// Gives a pro a sign-in to the pro portal (their own schedule, jobs and charges), resets the password, or switches it off.
// The password is hashed on the server and never stored in a form the browser can read back.
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generate = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => ALPHABET[b % ALPHABET.length]).join("");

export function PortalLogin({ p }: { p: Provider }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [loginId, setLoginId] = useState(p.loginId ?? p.email ?? p.phone ?? "");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const post = async (body: Record<string, unknown>) => {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/db/creds", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ providerId: p.id, ...body }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(typeof j.error === "string" ? j.error : "Could not save. Try again."); return false; }
      return true;
    } catch { setError("Could not reach the server. Check your connection."); return false; } finally { setBusy(false); }
  };

  const save = async () => {
    const pw = password;
    if (await post({ loginId, password: pw })) { setShown(pw); setPassword(""); setOpen(false); toast("success", p.loginId ? "Password reset" : "Login created"); }
  };
  const off = async () => {
    if (!(await confirm({ title: `Switch off ${p.name}'s login?`, body: "They are signed out and can no longer open the pro portal. Their jobs and history are kept. You can set a new login later.", confirmLabel: "Switch off", danger: true }))) return;
    if (await post({ disable: true })) { setShown(""); toast("success", "Login switched off"); }
  };

  return (
    <section className="space-y-3 rounded-lg border border-border/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold"><KeyRound className="h-4 w-4" aria-hidden /> Professional portal login</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Lets them see their own jobs, start work and enter their charges. They cannot see anyone else&apos;s work.</p>
        </div>
      </div>

      {p.loginId && !open && (
        <p className="text-sm">Signs in with <span className="break-all font-medium">{p.loginId}</span></p>
      )}
      {shown && (
        <p className="rounded-md bg-success/10 p-3 text-sm text-success">
          Give them this password now. It is not shown again: <span className="font-mono font-semibold">{shown}</span>
        </p>
      )}

      {open ? (
        <div className="space-y-3">
          <Field label="Sign-in name (email or phone)"><Input value={loginId} onChange={(e) => setLoginId(e.target.value)} autoComplete="off" /></Field>
          <Field label={p.loginId ? "New password" : "Password"}>
            <div className="flex gap-2">
              <Input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="At least 10 characters" />
              <Button type="button" variant="secondary" onClick={() => setPassword(generate())} aria-label="Generate a password"><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </Field>
          {error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => { setOpen(false); setError(""); setPassword(""); }}>Cancel</Button>
            <Button className="flex-1" disabled={busy || password.length < 10} onClick={save}>{busy ? "Saving…" : p.loginId ? "Reset password" : "Create login"}</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => { setShown(""); setOpen(true); }}>{p.loginId ? "Reset password" : "Set up login"}</Button>
          {p.loginId && <Button size="sm" variant="danger" disabled={busy} onClick={off}>Switch off login</Button>}
        </div>
      )}
      {!open && error && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
    </section>
  );
}
