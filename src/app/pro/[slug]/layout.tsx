import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPro } from "@/server/auth";
import { proView } from "@/server/pro";

export const dynamic = "force-dynamic";

async function me() {
  const pro = await getPro();
  return pro ? (await proView(pro.pid))?.me ?? null : null;
}

export async function generateMetadata(): Promise<Metadata> {
  const m = await me();
  return { title: m ? `${m.name} · My jobs` : "My jobs", robots: { index: false, follow: false } };
}

// The address carries the pro's name. Any other name sends them to their own.
export default async function ProSlugLayout({ children, params }: { children: React.ReactNode; params: { slug: string } }) {
  const m = await me();
  if (!m) redirect("/login");
  if (m.slug !== params.slug) redirect(`/pro/${m.slug}`); // a pro can only ever open their own account
  return <>{children}</>;
}
