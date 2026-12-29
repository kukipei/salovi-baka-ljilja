import ScarfForm from "@/app/_admin_components/ScarfForm";
import { getScarf, getScarves } from "@/app/_lib/data-service";
import { requireAdmin } from "@/app/_lib/session";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export async function generateStaticParams() {
  const scarves = await getScarves();
  return scarves.map((scarf) => ({ scarfId: String(scarf.id) }));
}

export default function Page({ params }: PageProps<"/scarves/[scarfId]">) {
  return (
    <Suspense
      fallback={
        <p className="max-w-6xl mx-auto mt-8 text-center text-primary-300">
          Loading scarf…
        </p>
      }
    >
      <ScarfDetails params={params} />
    </Suspense>
  );
}

async function ScarfDetails({
  params,
}: Pick<PageProps<"/scarves/[scarfId]">, "params">) {
  await requireAdmin();
  const { scarfId } = await params;
  const scarf = await getScarf(Number(scarfId));

  if (!scarf) notFound();

  const { image, name } = scarf;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:h-72 border border-primary-800 overflow-hidden">
        <div className="shrink-0 sm:h-full sm:max-w-1/2 border-b sm:border-b-0 sm:border-r border-primary-800">
          {image ? (
            <Image
              src={image}
              width={1600}
              height={1200}
              quality={75}
              sizes="(max-width: 640px) 100vw, 50vw"
              alt={`Šal ${name}`}
              className="w-full h-auto sm:w-auto sm:h-full sm:max-w-full object-contain"
            />
          ) : (
            <div className="aspect-4/3 sm:aspect-auto sm:h-full sm:w-72 bg-primary-900" />
          )}
        </div>
      </div>
      {/* Next keeps visited pages alive, and the fields of a kept form don't
          update when the scarf changes. The key makes a new form instead. */}
      <ScarfForm key={JSON.stringify(scarf)} scarf={scarf} />
    </>
  );
}
