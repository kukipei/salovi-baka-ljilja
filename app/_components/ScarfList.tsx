import ScarfCard from "@/app/_components/ScarfCard";
import { getScarves } from "@/app/_lib/data-service";

export default async function ScarfList() {
  const scarves = await getScarves();

  if (!scarves.length) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 xl:gap-14">
      {scarves.map((scarf) => (
        <ScarfCard scarf={scarf} key={scarf.id} />
      ))}
    </div>
  );
}
