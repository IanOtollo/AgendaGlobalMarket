import { ogCard } from "@/components/site/og-card";

export const alt = "One Agenda Global Market: your property, our responsibility, done right";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default async function Image() {
  return ogCard({ eyebrow: "", title: "", brandOnly: true });
}
