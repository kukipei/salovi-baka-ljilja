import ScarfList from "@/app/_admin_components/ScarfList";
import Link from "next/link";
import { Suspense } from "react";

function page() {
  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/admin/scarves/new"
        className="self-start px-3 py-1 border border-primary-900 hover:text-accent-400 transition-colors"
      >
        Dodaj šal
      </Link>
      <Suspense>
        <ScarfList />
      </Suspense>
    </div>
  );
}

export default page;
