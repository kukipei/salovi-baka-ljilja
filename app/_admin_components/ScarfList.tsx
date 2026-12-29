import ScarfCard from "@/app/_admin_components/ScarfCard";
import { getScarves } from "@/app/_lib/data-service";
import { requireAdmin } from "@/app/_lib/session";

export default async function ScarfList() {
  await requireAdmin();
  const scarves = await getScarves();

  if (!scarves.length) return null;

  return (
    <div className="grid grid-cols-1 gap-8 lg:gap-12 xl:gap-14">
      {scarves.map((scarf) => (
        <ScarfCard scarf={scarf} key={scarf.id} />
      ))}
    </div>
  );
}
