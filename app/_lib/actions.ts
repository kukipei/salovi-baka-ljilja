"use server";

import { auth } from "@/app/_lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

// Email/password sign-in and sign-up are in EmailAuthForm (Better Auth client),
// so they go through /api/auth and get Better Auth's rate limiting.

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
