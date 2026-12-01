import fs from "fs";
import path from "path";
import { anyApi } from "convex/server";
import { convexConfigured, convexHttp } from "./db";

// Pro password hashes. Kept apart from the records the admin's browser receives (db.getAll never includes them), so a
// hash can never reach a browser. Convex: the `meta` table under "cred:<providerId>". Local development: data/creds.json.
const FILE = path.join(process.cwd(), "data", "creds.json");
const secret = () => process.env.APP_SECRET as string;
const readFile = (): Record<string, string> => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return {}; } };

export async function getCred(pid: string): Promise<string | undefined> {
  if (convexConfigured()) return ((await convexHttp().query(anyApi.db.getCredential, { secret: secret(), key: pid })) as string | null) ?? undefined;
  return readFile()[pid];
}

/** An empty hash switches the login off. */
export async function setCred(pid: string, hash: string): Promise<void> {
  if (convexConfigured()) { await convexHttp().mutation(anyApi.db.setCredential, { secret: secret(), key: pid, value: hash }); return; }
  const all = readFile(); all[pid] = hash;
  fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(all));
}
