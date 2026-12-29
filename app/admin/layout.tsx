import { Suspense, type ReactNode } from "react";
import AdminSidebar from "@/app/_components/AdminSidebar";
import { requireAdmin } from "@/app/_lib/session";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="px-8 py-12">Učitavanje...</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

// Checks the role first, so non-admins never see the sidebar. This doesn't
// protect the pages: a layout isn't re-rendered on navigation and its pages
// run even when it fails, so every admin page calls requireAdmin() itself.
async function AdminShell({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar />
      <main className="flex-1 overflow-x-auto px-8 py-12">{children}</main>
    </div>
  );
}
