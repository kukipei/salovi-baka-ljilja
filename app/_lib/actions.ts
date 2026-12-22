"use server";

import { auth } from "@/app/_lib/auth";
import { emailAuthErrorMessage } from "@/app/_lib/auth-errors";
import { MAX_ITEMS, readCartIds, writeCartIds } from "@/app/_lib/cart";
import { getScarves } from "@/app/_lib/data-service";
import { rateLimit } from "@/app/_lib/rate-limit";
import { requireAdmin } from "@/app/_lib/session";
import { getIP, isAPIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";

const ROLES = ["user", "admin"] as const;

// State of the email form (EmailAuthForm, via useActionState)
export type EmailAuthState = { error?: string; sentTo?: string } | undefined;

// Where the link in the verification email lands (signed in after a valid
// link). A bad/expired link comes back as /account?error=<code>, which the
// proxy forwards to /login?error=<code> for signed-out users.
const VERIFY_CALLBACK = "/account";

// Better Auth rate-limits only requests to /api/auth, not auth.api calls, so
// the email actions do it here, with Better Auth's sign-in/sign-up limit:
// 3 tries per 10 seconds per IP.
async function isRateLimited(action: "sign-in" | "sign-up") {
  const ip = getIP(await headers(), auth.options) ?? "unknown";
  return !rateLimit(`${action}|${ip}`, 3, 10_000);
}

export async function signUpWithEmail(
  _prev: EmailAuthState,
  formData: FormData,
): Promise<EmailAuthState> {
  if (await isRateLimited("sign-up")) {
    return { error: emailAuthErrorMessage("TOO_MANY_REQUESTS") };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (name.length < 2) return { error: emailAuthErrorMessage("NAME_TOO_SHORT") };

  try {
    // Email verification is required, so sign-up doesn't sign the user in:
    // Better Auth emails a link, which signs them in when clicked.
    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: VERIFY_CALLBACK },
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error)) return { error: emailAuthErrorMessage(error.body?.code) };
    throw error;
  }
  return { sentTo: email };
}

export async function signInWithEmail(
  _prev: EmailAuthState,
  formData: FormData,
): Promise<EmailAuthState> {
  if (await isRateLimited("sign-in")) {
    return { error: emailAuthErrorMessage("TOO_MANY_REQUESTS") };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  try {
    // The session cookie is set by the nextCookies plugin. callbackURL is also
    // the link target of the fresh verification email sent when an unverified
    // user signs in (sendOnSignIn).
    await auth.api.signInEmail({
      body: { email, password, callbackURL: VERIFY_CALLBACK },
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error)) return { error: emailAuthErrorMessage(error.body?.code) };
    throw error;
  }
  // Outside try/catch: redirect() works by throwing. The new page (and the nav
  // avatar) render with the new session. replace: Back skips the login form.
  redirect("/account", RedirectType.replace);
}

export async function signInWithGoogle() {
  const res = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: "/account", // where to land after success
      errorCallbackURL: "/login", // Better Auth adds ?error=<code>
      // newUserCallbackURL: "/welcome",
    },
    headers: await headers(),
  });

  if (!res.url) throw new Error("Could not start Google sign-in");
  redirect(res.url); // sends the browser to Google's consent screen
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

// Admin only: change a user's role (form on /admin).
export async function setUserRole(formData: FormData) {
  const session = await requireAdmin();

  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!userId || !ROLES.includes(role as (typeof ROLES)[number])) {
    throw new Error("Invalid user or role");
  }
  // don't let an admin remove their own admin role and lock themselves out
  if (userId === session.user.id) throw new Error("You can't change your own role");

  await auth.api.setRole({
    body: { userId, role: role as (typeof ROLES)[number] },
    headers: await headers(),
  });
  revalidatePath("/admin");
}

/////////////
// Cart
// No login needed: these only change the caller's own cookie, and prices are
// always read from the database. Setting the cookie makes Next re-render the
// current page and its layouts, so the badge and buttons update by themselves.

// Ids of the scarves that exist now (cached catalog)
async function catalogIds() {
  const scarves = await getScarves();
  return new Set(scarves.map((scarf) => scarf.id));
}

export async function addToCart(scarfId: number) {
  const catalog = await catalogIds();
  if (!catalog.has(scarfId)) throw new Error("Scarf not found");

  // keep only scarves that still exist; each scarf at most once
  const ids = (await readCartIds()).filter((id) => catalog.has(id));
  if (!ids.includes(scarfId)) {
    if (ids.length >= MAX_ITEMS) throw new Error("The cart is full");
    ids.push(scarfId);
  }
  await writeCartIds(ids);
}

export async function removeFromCart(scarfId: number) {
  const catalog = await catalogIds();
  const ids = (await readCartIds()).filter(
    (id) => id !== scarfId && catalog.has(id),
  );
  await writeCartIds(ids);
}

// For checkout later: empty the cart after an order is placed.
export async function clearCart() {
  await writeCartIds([]);
}
