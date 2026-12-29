import { getCart } from "@/app/_lib/cart";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import OrderForm from "@/app/_components/OrderForm";

async function Page() {
  return (
    <div>
      <Suspense fallback={<p className="text-primary-300">Učitavanje...</p>}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}

async function CheckoutContent() {
  const { items, total } = await getCart();

  return (
    <>
      <ul className="flex flex-wrap gap-4 mb-10">
        {items.map(({ id, name, price, image }) => (
          <li
            key={id}
            className="flex flex-col items-center gap-4 sm:gap-6 border border-primary-800 bg-primary-950 transition-opacity has-data-pending:opacity-30"
          >
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 border-r border-primary-800 bg-primary-900">
              {image && (
                <Link href={`/scarves/${id}`}>
                  <Image
                    src={image}
                    fill
                    sizes="112px"
                    alt={`Šal ${name}`}
                    className="object-cover"
                  />
                </Link>
              )}
            </div>
            <p>{price} din.</p>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-1 lg:grid-cols-[7fr_3fr] gap-8 items-start">
        <div className="space-y-2 lg:order-last">
          <p className="text-xl">
            Ukupno: <span className="font-semibold">{total} din.</span>
          </p>
          <p>Plaćanje pouzećem</p>
          <p className="text-sm text-primary-300">Poštarinu plaćate kuriru</p>
        </div>
        <div className="min-w-0">
          <OrderForm />
        </div>
      </div>
    </>
  );
}

export default Page;
