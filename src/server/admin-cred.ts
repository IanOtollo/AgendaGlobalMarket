import { getCred, setCred } from "./creds";

// The admin's password hash. It is set by the admin themselves on the first sign-in (the login page asks for a new password) and is kept in
// the same private credential store as the pros' hashes (never in a record a browser receives). ADMIN_PASSWORD_HASH, if set in the
// environment, takes precedence (this is what `npm run admin:create` writes).
const KEY = "__admin__";
export const adminEmail = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();

export async function adminHash(): Promise<string | undefined> {
  return process.env.ADMIN_PASSWORD_HASH?.trim() || (await getCred(KEY)) || undefined;
}
export const setAdminHash = (hash: string) => setCred(KEY, hash);
