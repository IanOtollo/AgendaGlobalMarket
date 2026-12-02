import { AdminRouteSkeleton } from "@/components/admin/route-skeletons";

// Shown inside the admin frame while the next admin page loads: a placeholder built from the real page being opened.
export default function AdminLoading() {
  return <AdminRouteSkeleton />;
}
