import { redirect } from "next/navigation";
import { getPro } from "@/server/auth";
import { proView } from "@/server/pro";

export const dynamic = "force-dynamic";

// /pro sends each pro to their own account, which carries their name: /pro/esther-wairimu
export default async function ProIndex() {
  const pro = await getPro();
  const view = pro ? await proView(pro.pid) : null;
  if (!view) redirect("/login");
  redirect(`/pro/${view.me.slug}`);
}
