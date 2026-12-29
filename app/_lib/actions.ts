"use server";

import { auth } from "@/app/_lib/auth";
import { emailAuthErrorMessage } from "@/app/_lib/auth-errors";
import { getCart, MAX_ITEMS, readCartIds, writeCartIds } from "@/app/_lib/cart";
import {
  getScarf,
  getScarves,
  getScarvesByCartIds,
} from "@/app/_lib/data-service";
import { sendOrderEmail } from "@/app/_lib/email";
import { placeOrder, type PlacedOrder } from "@/app/_lib/orders";
import { rateLimit } from "@/app/_lib/rate-limit";
import {
  deleteUnusedScarfImage,
  uploadScarfImage,
} from "@/app/_lib/scarf-images";
import { getSession, requireAdmin } from "@/app/_lib/session";
import { getIP, isAPIError } from "better-auth/api";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { after } from "next/server";
import { supabase } from "./supabase";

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
async function isRateLimited(action: "sign-in" | "sign-up" | "order") {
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
  if (name.length < 2)
    return { error: emailAuthErrorMessage("NAME_TOO_SHORT") };

  try {
    // Email verification is required, so sign-up doesn't sign the user in:
    // Better Auth emails a link, which signs them in when clicked.
    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: VERIFY_CALLBACK },
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error))
      return { error: emailAuthErrorMessage(error.body?.code) };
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
    if (isAPIError(error))
      return { error: emailAuthErrorMessage(error.body?.code) };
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
  if (userId === session.user.id)
    throw new Error("You can't change your own role");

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
  const scarves = await getScarves();
  const scarf = scarves.find((scarf) => scarf.id === scarfId);
  if (!scarf) throw new Error("Scarf not found");
  if (scarf.is_sold) throw new Error("Scarf is sold");

  // keep only scarves that still exist; each scarf at most once
  const catalog = await catalogIds();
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

// Empty the cart after an order is placed.
export async function clearCart() {
  await writeCartIds([]);
}

// checkout
type CheckoutField =
  | "name"
  | "surname"
  | "address"
  | "city"
  | "phone"
  | "postalCode";

export type CheckoutState =
  | {
      message?: string; // error for the whole form
      errors: Partial<Record<CheckoutField, string>>;
      values: Record<CheckoutField, string>;
    }
  | undefined;

export async function checkout(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const get = (field: CheckoutField) =>
    String(formData.get(field) ?? "").trim();

  const values = {
    name: get("name"),
    surname: get("surname"),
    address: get("address"),
    city: get("city"),
    postalCode: get("postalCode"),
    phone: get("phone"),
  };

  if (await isRateLimited("order")) {
    return {
      message: emailAuthErrorMessage("TOO_MANY_REQUESTS"),
      errors: {},
      values,
    };
  }

  const errors: Partial<Record<CheckoutField, string>> = {};
  if (!values.name) errors.name = "Unesite ime";
  if (!values.surname) errors.surname = "Unesite prezime";
  if (!values.address) errors.address = "Unesite adresu";
  if (!values.city) errors.city = "Unesite grad";
  if (!values.postalCode) errors.postalCode = "Unesite poštanski broj";
  if (!values.phone) errors.phone = "Unesite broj telefona";

  if (Object.keys(errors).length > 0) return { errors, values };

  const { items } = await getCart();
  if (!items.length) {
    return { message: "Vaša korpa je prazna", errors: {}, values };
  }

  const ids = items.map((item) => item.id);
  const availableIds = new Set(await getScarvesByCartIds(ids));
  const soldItems = items.filter((item) => !availableIds.has(item.id));

  if (soldItems.length > 0) {
    updateTag("scarves"); // the cached scarves are out of date
    const names = soldItems.map((item) => item.name).join(", ");
    return { message: `Nije više dostupno: ${names}`, errors: {}, values };
  }

  const session = await getSession(); // guests can order too

  let order: PlacedOrder | null;
  try {
    order = await placeOrder({
      ...values,
      scarfIds: ids,
      userId: session?.user.id,
    });
  } catch (error) {
    console.error(error);
    return {
      message: "Porudžbina nije sačuvana. Pokušajte ponovo.",
      errors: {},
      values,
    };
  }

  updateTag("scarves");

  // someone else bought one of the scarves after the check above
  if (!order) {
    return {
      message: "Neki od šalova u korpi više nije dostupan.",
      errors: {},
      values,
    };
  }

  // Runs after the response: the customer doesn't wait for the email, and the
  // order stands even if sending fails (Next logs the error).
  after(() => sendOrderEmail({ ...values, ...order }));

  await clearCart();
  redirect("/checkout/success");
}

/////////////
// Scarves (admin only)

type ScarfField = "name" | "price" | "description" | "image";

// State of the scarf form (ScarfForm, via useActionState)
export type ScarfFormState =
  | {
      message?: string; // error for the whole form
      errors?: Partial<Record<ScarfField, string>>;
    }
  | undefined;

// Shared by createScarf and updateScarf
function readScarfForm(formData: FormData) {
  const get = (field: ScarfField) => String(formData.get(field) ?? "").trim();

  const price = get("price");
  const data = {
    name: get("name"),
    price: Number(price),
    description: get("description"),
    is_sold: formData.has("is_sold"),
  };

  // When no photo is chosen, the browser sends an empty file
  const file = formData.get("image");
  const image = file instanceof File && file.size > 0 ? file : null;

  const errors: Partial<Record<ScarfField, string>> = {};
  if (!data.name) errors.name = "Unesite ime";
  // digits only: Number("1.500") would be saved as 1.5
  if (!/^\d+$/.test(price))
    errors.price = "Unesite cenu kao ceo broj, npr. 1500";
  if (!data.description) errors.description = "Unesite opis";
  // the form always sends a JPEG (see shrinkImage)
  if (image && image.type !== "image/jpeg")
    errors.image = "Izaberite JPG, PNG ili WebP sliku";

  return { data, image, errors };
}

export async function createScarf(formData: FormData): Promise<ScarfFormState> {
  await requireAdmin();

  const { data, image, errors } = readScarfForm(formData);
  if (!image) errors.image = "Izaberite sliku";
  if (!image || Object.keys(errors).length > 0) return { errors };

  let imageUrl: string | undefined;

  try {
    imageUrl = await uploadScarfImage(image);
    await supabase
      .from("scarves")
      .insert({ ...data, image: imageUrl })
      .throwOnError();
  } catch (error) {
    console.error(error);
    after(() => deleteUnusedScarfImage(imageUrl));
    return { message: "Šal nije sačuvan. Pokušajte ponovo." };
  }

  updateTag("scarves");
  redirect("/admin/scarves");
}

export async function updateScarf(formData: FormData): Promise<ScarfFormState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid scarf id");

  const { data, image, errors } = readScarfForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  let imageUrl: string | undefined; // undefined = keep the current photo
  let oldImageUrl: string | null;

  try {
    const { data: old } = await supabase
      .from("scarves")
      .select("image")
      .eq("id", id)
      .single()
      .throwOnError();
    oldImageUrl = old.image;

    if (image) imageUrl = await uploadScarfImage(image);
    await supabase
      .from("scarves")
      .update({ ...data, image: imageUrl })
      .eq("id", id)
      .throwOnError();
  } catch (error) {
    console.error(error);
    after(() => deleteUnusedScarfImage(imageUrl));
    return { message: "Izmene nisu sačuvane. Pokušajte ponovo." };
  }

  // The replaced photo isn't needed any more
  if (imageUrl) after(() => deleteUnusedScarfImage(oldImageUrl));

  updateTag("scarves");
  redirect("/admin/scarves");
}

export async function deleteScarf(formData: FormData): Promise<ScarfFormState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid scarf id");

  const { data, error } = await supabase
    .from("scarves")
    .delete()
    .eq("id", id)
    .select("image");

  if (error) {
    return { message: "Šal nije obrisan. Pokušajte ponovo." };
  }

  after(() => deleteUnusedScarfImage(data[0]?.image));

  updateTag("scarves");
}
