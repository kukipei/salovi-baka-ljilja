import Link from "next/link";
import { ShoppingCartIcon } from "@heroicons/react/24/solid";
import { getCart } from "@/app/_lib/cart";

// Cart icon with a count badge. It doesn't read the cookie itself, so it is
// also the Suspense fallback in the nav.
export function CartLink({ count = 0 }: { count?: number }) {
  return (
    <Link
      href="/cart"
      aria-label={count ? `Korpa (${count})` : "Korpa"}
      className="relative block hover:text-accent-400 transition-colors"
    >
      <ShoppingCartIcon className="h-8 w-8" />
      {count > 0 && (
        <span className="absolute -top-2 -right-2 flex items-center justify-center h-5 min-w-5 px-1 rounded-full bg-accent-500 text-primary-900 text-xs font-semibold">
          {count}
        </span>
      )}
    </Link>
  );
}

// Reads the cart cookie, so render it inside <Suspense> (cacheComponents).
export default async function Cart() {
  const { items } = await getCart();
  return <CartLink count={items.length} />;
}
