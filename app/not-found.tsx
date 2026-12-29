import ShopLayout from "@/app/(shop)/layout";
import ShopNotFound from "@/app/(shop)/not-found";

// Unknown URLs, and /admin for non-admins. Both render in the root layout,
// which has no header, so the shop layout is added here.
export default function NotFound() {
  return (
    <ShopLayout>
      <ShopNotFound />
    </ShopLayout>
  );
}
