import { UsersIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AddToCartButtonPlaceholder } from "@/app/_components/AddToCartButton";
import CartStatus from "@/app/_components/CartStatus";
import { ScarfType } from "@/app/_types/supabase";

export default function ScarfCard({ scarf }: { scarf: ScarfType }) {
  const { id, name, price, description, image } = scarf;

  return (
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

      <div className="flex flex-col flex-1 min-w-0 bg-primary-950">
        <div className="pt-4 pb-3 px-4 sm:pt-5 sm:pb-4 sm:px-7">
          <h3 className="text-accent-500 font-semibold text-xl sm:text-2xl mb-3">
            Šal {name}
          </h3>

          <div className="flex gap-3 items-start mb-2">
            <UsersIcon className="h-5 w-5 shrink-0 mt-1 text-primary-600" />
            <p className="text-base sm:text-lg text-primary-200 sm:line-clamp-3">
              {description}
            </p>
          </div>

          <p className="flex justify-end items-baseline">
            <span className="text-2xl sm:text-3xl font-[350]">{price} din</span>
          </p>
        </div>

        {/* Only the cart button reads the cart cookie; the rest stays cached */}
        <div className="mt-auto flex flex-col sm:flex-row sm:justify-end border-t border-primary-800">
          <div className="border-b sm:border-b-0 sm:border-l border-primary-800">
            <Suspense fallback={<AddToCartButtonPlaceholder />}>
              <CartStatus scarfId={id} />
            </Suspense>
          </div>
          <Link
            href={`/scarves/${id}`}
            className="block text-center sm:border-l border-primary-800 py-3 sm:py-4 px-6 hover:bg-accent-600 hover:text-primary-900 transition-colors"
          >
            Details &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
