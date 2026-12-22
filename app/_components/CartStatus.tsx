import AddToCartButton from "@/app/_components/AddToCartButton";
import { getCart } from "@/app/_lib/cart";

// The only part of a scarf card that depends on the visitor. It reads the
// cart cookie, so render it inside <Suspense> (cacheComponents).
export default async function CartStatus({ scarfId }: { scarfId: number }) {
  const { items } = await getCart();
  const inCart = items.some((scarf) => scarf.id === scarfId);

  return <AddToCartButton scarfId={scarfId} inCart={inCart} />;
}
