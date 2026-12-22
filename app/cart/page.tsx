import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import RemoveFromCartButton from "@/app/_components/RemoveFromCartButton";
import { removeFromCart } from "@/app/_lib/actions";
import { getCart } from "@/app/_lib/cart";

export const metadata = {
  title: "Korpa",
};

export default function Page() {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl mb-10 text-accent-400 font-medium">Korpa</h1>
      <Suspense fallback={<p className="text-primary-300">Učitavanje...</p>}>
        <CartContents />
      </Suspense>
    </div>
  );
}

// Reads the cart cookie, so it stays inside <Suspense> (cacheComponents).
async function CartContents() {
  const { items, total } = await getCart();

  if (!items.length) {
    return (
      <div className="flex flex-col items-start gap-6">
        <p className="text-lg text-primary-200">Vaša korpa je prazna.</p>
        <Link
          href="/scarves"
          className="bg-accent-500 px-6 py-4 text-primary-800 font-semibold hover:bg-accent-600 transition-colors"
        >
          Pogledaj šalove
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-4 mb-10">
        {items.map(({ id, name, price, image }) => (
          <li
            key={id}
            className="flex items-center gap-4 sm:gap-6 border border-primary-800 bg-primary-950 transition-opacity has-data-pending:opacity-30"
          >
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 border-r border-primary-800 bg-primary-900">
              {image && (
                <Image
                  src={image}
                  fill
                  sizes="112px"
                  alt={`Šal ${name}`}
                  className="object-cover"
                />
              )}
            </div>
            <Link
              href={`/scarves/${id}`}
              className="flex-1 min-w-0 text-lg sm:text-xl font-semibold text-accent-500 hover:text-accent-400 transition-colors"
            >
              Šal {name}
            </Link>
            <p className="text-lg sm:text-xl font-[350] whitespace-nowrap">
              {price} din
            </p>
            <RemoveFromCartButton removeAction={removeFromCart.bind(null, id)} />
          </li>
        ))}
      </ul>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-primary-800 pt-6">
        <p className="text-2xl sm:text-3xl">
          Ukupno: <span className="font-semibold">{total} din</span>
        </p>
        {/* Enable once checkout exists */}
        <button
          type="button"
          disabled
          className="bg-accent-500 px-8 py-4 text-primary-800 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Nastavi na poručivanje
        </button>
      </div>
    </>
  );
}
