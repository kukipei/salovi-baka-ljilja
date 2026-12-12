"use server";

import { auth } from "@/app/_lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

export type AuthState = { error?: string } | undefined;

const messages: Record<string, string> = {
  USER_ALREADY_EXISTS: "Korisnik sa ovim email-om već postoji.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Korisnik sa ovim email-om već postoji.",
  INVALID_EMAIL_OR_PASSWORD: "Pogrešan email ili lozinka.",
  INVALID_EMAIL: "Unesite ispravan email.",
  PASSWORD_TOO_SHORT: "Lozinka mora imati najmanje 8 karaktera.",
};

function toAuthState(e: unknown): AuthState {
  if (e instanceof APIError) {
    return {
      error:
        messages[e.body?.code ?? ""] ?? "Došlo je do greške. Pokušajte ponovo.",
    };
  }
  throw e; // unexpected error → error.tsx
}

export async function signInWithGoogle() {
  const res = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: "/account", // where to land after success
      errorCallbackURL: "/login?error=oauth",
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

export async function signUpWithEmail(
  _: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) return { error: "Ime mora imati najmanje 2 karaktera." };

  try {
    // creates the user and the hashed password, and logs them in (autoSignIn is on by default)
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
  } catch (e) {
    return toAuthState(e);
  }
  redirect("/account"); // outside try/catch: redirect() works by throwing
}

export async function signInWithEmail(
  _: AuthState,
  formData: FormData,
): Promise<AuthState> {
  try {
    await auth.api.signInEmail({
      body: {
        email: String(formData.get("email") ?? "").trim(),
        password: String(formData.get("password") ?? ""),
      },
      headers: await headers(),
    });
  } catch (e) {
    return toAuthState(e);
  }
  redirect("/account");
}
