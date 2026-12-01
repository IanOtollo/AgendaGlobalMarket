import { BrandLoader } from "@/components/ui/brand-loader";

// Public site page changes: the header and footer stay put and the real logo shows in the page area.
export default function Loading() {
  return <BrandLoader full={false} adaptive className="min-h-[60vh] py-16" />;
}
