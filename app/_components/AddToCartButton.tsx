"use client";

import { useOptimistic } from "react";
import { addToCart, removeFromCart } from "@/app/_lib/actions";

const buttonClass =
  "block w-full sm:w-auto py-3 sm:py-4 px-6 text-center hover:bg-accent-600 hover:text-primary-900 transition-colors disabled:opacity-50 disabled:pointer-events-none";

export default function AddToCartButton({
  scarfId,
  inCart,
}: {
  scarfId: number;
  inCart: boolean;
}) {
  // Shows the new state at once. When the server answers, the page re-renders
  // (the cookie changed) and the real `inCart` prop takes over.
  const [optimisticInCart, setOptimisticInCart] = useOptimistic(inCart);

  return (
    <form
      action={async () => {
        setOptimisticInCart(!optimisticInCart);
        if (optimisticInCart) await removeFromCart(scarfId);
        else await addToCart(scarfId);
      }}
    >
      <button type="submit" className={buttonClass}>
        {optimisticInCart ? "Ukloni iz korpe" : "Dodaj u korpu"}
      </button>
    </form>
  );
}

// Same size, not clickable: the Suspense fallback while the cart is read.
export function AddToCartButtonPlaceholder() {
  return (
    <button type="button" disabled className={buttonClass}>
      Dodaj u korpu
    </button>
  );
}
