import { SiteRouteSkeleton } from "@/components/site/route-skeletons";

// Public site page changes: the header and footer stay put, and the page area shows a placeholder built from the real page being opened.
export default function Loading() {
  return <SiteRouteSkeleton />;
}
