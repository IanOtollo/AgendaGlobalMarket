import { BrandLoader } from "@/components/ui/brand-loader";

// Shown while the first server work for any page is pending, for example the admin and pro areas reading their data.
export default function Loading() {
  return <BrandLoader />;
}
