import { UsersIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import Link from "next/link";
import { ScarfType } from "@/app/_types/supabase";

export default function ScarfCard({ scarf }: { scarf: ScarfType }) {
  const { id, name, price, description, image } = scarf;

  return (
    <div className="flex flex-col sm:flex-row border border-primary-800 overflow-hidden">
      <div className="relative aspect-[4/3] sm:aspect-auto sm:flex-1 border-b sm:border-b-0 sm:border-r border-primary-800">
        {image ? (
          <Image
            src={image}
            fill
            quality={75}
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
            alt={`Šal ${name}`}
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-primary-900" />
        )}
      </div>

      <div className="flex flex-col sm:flex-[1.2] bg-primary-950">
        <div className="pt-4 pb-3 px-4 sm:pt-5 sm:pb-4 sm:px-7">
          <h3 className="text-accent-500 font-semibold text-xl sm:text-2xl mb-3">
            Šal {name}
          </h3>

          <div className="flex gap-3 items-start mb-2">
            <UsersIcon className="h-5 w-5 shrink-0 mt-1 text-primary-600" />
            <p className="text-base sm:text-lg text-primary-200">
              {description}
            </p>
          </div>

          <p className="flex justify-end items-baseline">
            <span className="text-2xl sm:text-3xl font-[350]">{price} din</span>
          </p>
        </div>

        <div className="mt-auto border-t border-primary-800 sm:text-right">
          <Link
            href={`/scarves/${id}`}
            className="block sm:inline-block text-center sm:border-l border-primary-800 py-3 sm:py-4 px-6 hover:bg-accent-600 hover:text-primary-900 transition-colors"
          >
            Details & reservation &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
