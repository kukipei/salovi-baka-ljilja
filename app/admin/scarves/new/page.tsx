import { Suspense } from "react";
import { requireAdmin } from "@/app/_lib/session";
import ScarfForm from "@/app/_admin_components/ScarfForm";

async function NewScarf() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-8">
      <h1>Novi šal</h1>
      <ScarfForm />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p>Učitavanje...</p>}>
      <NewScarf />
    </Suspense>
  );
}
