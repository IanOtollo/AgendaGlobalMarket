import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPro } from "@/server/auth";
import { proView } from "@/server/pro";
import { BRAND } from "@/lib/config";
import { ProShell } from "@/components/pro/pro-shell";

export const metadata: Metadata = { title: "My jobs", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// Second gate (the middleware is the first): a signed-in, still-employed pro, or back to sign in.
export default async function ProLayout({ children }: { children: React.ReactNode }) {
  const pro = await getPro();
  const view = pro ? await proView(pro.pid) : null;
  if (!view) redirect("/login");
  return <ProShell name={view.me.name} trade={view.me.category} business={BRAND.name} slug={view.me.slug}>{children}</ProShell>;
}
