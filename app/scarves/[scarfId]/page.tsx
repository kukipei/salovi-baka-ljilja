import { getScarf, getScarves } from "@/app/_lib/data-service";
import { AddToCartButtonPlaceholder } from "@/app/_components/AddToCartButton";
import CartStatus from "@/app/_components/CartStatus";
import { EyeSlashIcon, MapPinIcon } from "@heroicons/react/24/solid";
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

  const { id, name, price, image, description, is_sold } = scarf;

  return (
    <div className="max-w-6xl mx-auto mt-4 sm:mt-8 px-4 sm:px-6 lg:px-0">
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_4fr] gap-6 sm:gap-10 lg:gap-20 border border-primary-800 lg:py-3 lg:px-10 mb-12 sm:mb-16 lg:mb-24 overflow-hidden lg:overflow-visible">
        <div className="relative aspect-4/3 lg:aspect-auto lg:min-h-100 lg:scale-[1.15] lg:-translate-x-3">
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
          <h3 className="text-accent-100 font-black text-4xl sm:text-5xl lg:text-7xl mb-5 bg-primary-950 lg:translate-x-63.5 lg:p-6 lg:pb-1 lg:w-[150%] wrap-break-words">
            Šal {name}
          </h3>

          <p className="text-base sm:text-lg text-primary-300 mb-8 lg:mb-10">
            {description}
          </p>

          {/* Price and cart button: only the button reads the cart cookie */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border border-primary-800 mb-8">
            <p className="px-6 py-3 text-2xl sm:text-3xl font-[350] whitespace-nowrap">
              {price} din
            </p>
            <div className="border-t sm:border-t-0 sm:border-l border-primary-800">
              {is_sold ? (
                <p className="py-3 sm:py-4 px-6 text-center text-primary-300">
                  Prodato
                </p>
              ) : (
                <Suspense fallback={<AddToCartButtonPlaceholder />}>
                  <CartStatus scarfId={id} />
                </Suspense>
              )}
            </div>
          </div>

          <ul className="flex flex-col gap-4 mb-7">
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
    </div>
  );
}
