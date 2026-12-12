import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/_lib/auth";

// Real (DB-backed) session check. `cache` dedupes it within one request,
// so the page and the nav can both call it for a single DB query.
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

// Use in protected pages, layouts and server actions.
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
