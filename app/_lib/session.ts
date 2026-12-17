import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/app/_lib/auth";

// Real (DB-backed) session check. `cache` dedupes it within one request,
// so the page and the nav can both call it for a single DB query.
// `connection()` marks the rest as request-time, so better-auth's random
// values (session tokens/IDs) never run during prerendering (cacheComponents).
export const getSession = cache(async () => {
  await connection();
  return auth.api.getSession({ headers: await headers() });
});

// Use in protected pages, layouts and server actions.
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

// Use in admin-only pages, layouts and server actions.
// Non-admins get a 404, so the admin area isn't revealed.
export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== "admin") notFound();
  return session;
}
