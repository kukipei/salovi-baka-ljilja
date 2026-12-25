import "server-only";

import { pool } from "@/app/_lib/db";

export type NewOrder = {
  scarfIds: number[]; // no duplicates
  name: string;
  surname: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  userId?: string;
};

type ScarfRow = { id: string; name: string | null; price: number };

export type PlacedOrder = { id: string; items: ScarfRow[]; total: number };

// Saves an order and marks its scarves as sold in one transaction: all or
// nothing. Returns null, and changes nothing, if any scarf is sold or missing.
export async function placeOrder(order: NewOrder): Promise<PlacedOrder | null> {
  const client = await pool.connect();
  let failure: Error | undefined;

  try {
    await client.query("BEGIN");

    // Only unsold scarves are updated. A second order for the same scarf waits
    // here until this one finishes, then no longer finds it unsold. Locking in
    // id order keeps two overlapping orders from blocking each other.
    const { rows: scarves } = await client.query<ScarfRow>(
      `UPDATE public.scarves SET is_sold = true
       WHERE id IN (
         SELECT id FROM public.scarves
         WHERE id = ANY($1::bigint[]) AND NOT is_sold
         ORDER BY id
         FOR UPDATE
       )
       RETURNING id, name, round(price)::integer AS price`,
      [order.scarfIds],
    );

    if (!scarves.length || scarves.length !== order.scarfIds.length) {
      await client.query("ROLLBACK");
      return null;
    }

    const total = scarves.reduce((sum, scarf) => sum + scarf.price, 0);

    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO public.orders
         (name, surname, address, city, postal_code, phone, user_id, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        order.name,
        order.surname,
        order.address,
        order.city,
        order.postalCode,
        order.phone,
        order.userId ?? null,
        total,
      ],
    );

    await client.query(
      `INSERT INTO public.order_items (order_id, scarf_id, name, price)
       SELECT $1::bigint, * FROM unnest($2::bigint[], $3::text[], $4::integer[])`,
      [
        rows[0].id,
        scarves.map((scarf) => scarf.id),
        scarves.map((scarf) => scarf.name),
        scarves.map((scarf) => scarf.price),
      ],
    );

    await client.query("COMMIT");
    return { id: rows[0].id, items: scarves, total };
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
    throw failure;
  } finally {
    // After an error the connection is closed instead of reused, which also
    // makes Postgres roll back the unfinished transaction.
    client.release(failure);
  }
}
