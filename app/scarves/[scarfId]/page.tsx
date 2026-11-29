import { getScarf, getScarves } from "@/app/_lib/data-service";
import { EyeSlashIcon, MapPinIcon, UsersIcon } from "@heroicons/react/24/solid";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export async function generateMetadata({
  params,
}: Pick<PageProps<"/scarves/[scarfId]">, "params">): Promise<Metadata> {
  const { scarfId } = await params;
  const scarf = await getScarf(Number(scarfId));

  if (!scarf) notFound();

  return { title: `Šal ${scarf.name}` };
}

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
  const { scarfId } = await params;
  const scarf = await getScarf(Number(scarfId));

  if (!scarf) notFound();

  const { name, price, image, description } = scarf;

  return (
    <div className="max-w-6xl mx-auto mt-4 sm:mt-8 px-4 sm:px-6 lg:px-0">
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_4fr] gap-6 sm:gap-10 lg:gap-20 border border-primary-800 lg:py-3 lg:px-10 mb-12 sm:mb-16 lg:mb-24 overflow-hidden lg:overflow-visible">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[400px] lg:scale-[1.15] lg:-translate-x-3">
          {image ? (
            <Image
              src={image}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 500px"
              alt={`Šal ${name}`}
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-primary-900" />
          )}
        </div>

        <div className="px-4 pb-6 sm:px-6 sm:pb-8 lg:p-0">
          <h3 className="text-accent-100 font-black text-4xl sm:text-5xl lg:text-7xl mb-5 bg-primary-950 lg:translate-x-[-254px] lg:p-6 lg:pb-1 lg:w-[150%] break-words">
            Cabin {name}
          </h3>

          <p className="text-base sm:text-lg text-primary-300 mb-8 lg:mb-10">
            {description}
          </p>

          <ul className="flex flex-col gap-4 mb-7">
            <li className="flex gap-3 items-start">
              <UsersIcon className="h-5 w-5 shrink-0 mt-1 text-primary-600" />
              <span className="text-base sm:text-lg">
                For up to <span className="font-bold">{price}</span> guests
              </span>
            </li>
            <li className="flex gap-3 items-start">
              <MapPinIcon className="h-5 w-5 shrink-0 mt-1 text-primary-600" />
              <span className="text-base sm:text-lg">
                Located in the heart of the{" "}
                <span className="font-bold">Sokobanja</span> (Srbija)
              </span>
            </li>
            <li className="flex gap-3 items-start">
              <EyeSlashIcon className="h-5 w-5 shrink-0 mt-1 text-primary-600" />
              <span className="text-base sm:text-lg">
                Privacy <span className="font-bold">100%</span> guaranteed
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-center">
          Reserve today. Pay on arrival.
        </h2>
      </div>
    </div>
  );
}
