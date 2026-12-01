// One spelling for a sign-in name, so "0712 345 678", "+254712345678" and "Jane@Mail.com" always match what was saved.
export function normalizeLoginId(raw: string): string {
  const s = raw.trim();
  if (s.includes("@")) return s.toLowerCase();
  const d = s.replace(/\D/g, "");
  return d.startsWith("0") ? `254${d.slice(1)}` : d;
}
export const validLoginId = (raw: string) => {
  const s = raw.trim();
  return s.length <= 120 && (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || normalizeLoginId(s).length >= 9);
};
