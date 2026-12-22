import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { getScarves } from "@/app/_lib/data-service";
import type { ScarfType } from "@/app/_types/supabase";

// The cart is a list of scarf ids in an httpOnly cookie. Each scarf is one of
// a kind, so there are no quantities. The cookie can be edited by the user,
// so it is checked on every read, and prices always come from the database.

const CART_COOKIE = "cart",
  MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds

export const MAX_ITEMS = 50;

export type Cart = { items: ScarfType[]; total: number };

// Cookie value -> scarf ids. Anything unexpected becomes an empty cart.
function parseCartIds(value: string | undefined): number[] {
  if (!value) return [];
  try {
    const data: unknown = JSON.parse(value);
    if (!Array.isArray(data)) return [];
    const ids = data.filter(
      (id): id is number => Number.isSafeInteger(id) && id > 0,
    );
    return [...new Set(ids)].slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

// Ids from the cookie (may include scarves that were deleted since).
export async function readCartIds(): Promise<number[]> {
  const cookieStore = await cookies();
  return parseCartIds(cookieStore.get(CART_COOKIE)?.value);
}

// Only from Server Actions: cookies can't be set while a page renders.
export async function writeCartIds(ids: number[]) {
  const cookieStore = await cookies();

  if (!ids.length) {
    cookieStore.delete(CART_COOKIE);
    return;
  }

  cookieStore.set(CART_COOKIE, JSON.stringify(ids), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

// The scarves in the cart, in the order they were added, and their total from
// database prices. Ids of deleted scarves drop out. `cache` dedupes it within
// one request, so the nav badges and every card share a single cookie read.
// It reads cookies, so render whatever calls it inside <Suspense>.
export const getCart = cache(async (): Promise<Cart> => {
  const ids = await readCartIds();
  if (!ids.length) return { items: [], total: 0 };

  const scarves = await getScarves(); // cached catalog ("use cache")
  const byId = new Map(scarves.map((scarf) => [scarf.id, scarf] as const));
  const items = ids
    .map((id) => byId.get(id))
    .filter((scarf): scarf is ScarfType => scarf !== undefined);
  const total = items.reduce((sum, scarf) => sum + (scarf.price ?? 0), 0);

  return { items, total };
});
