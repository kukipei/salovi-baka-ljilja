"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/_lib/auth-client";
import { emailAuthErrorMessage } from "@/app/_lib/auth-errors";

type FormState = { error?: string; sentTo?: string } | undefined;

// Where the link in the verification email lands (signed in after a valid
// link). A bad/expired link comes back as /account?error=<code>, which the
// proxy forwards to /login?error=<code> for signed-out users.
const VERIFY_CALLBACK = "/account";

const input =
  "w-full px-4 py-3 rounded-md border border-foreground bg-transparent";

export default function EmailAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, pending] = useActionState(
    async (_: FormState, formData: FormData): Promise<FormState> => {
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");

      if (mode === "signup") {
        // Email verification is required, so sign-up doesn't sign the user in:
        // Better Auth emails a link, which signs them in when clicked.
        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
          callbackURL: VERIFY_CALLBACK,
        });
        if (error) return { error: emailAuthErrorMessage(error) };
        return { sentTo: email };
      }

      // callbackURL is also the link target of the fresh verification email
      // sent when an unverified user signs in (sendOnSignIn).
      const { error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: VERIFY_CALLBACK,
      });
      if (error) return { error: emailAuthErrorMessage(error) };

      router.replace("/account");
      router.refresh(); // re-render server components (nav avatar) with the new session
      return undefined;
    },
    undefined,
  );

  if (state?.sentTo) {
    return (
      <div className="flex flex-col gap-4 w-full max-w-sm text-center">
        <p>
          Poslali smo link za potvrdu na <strong>{state.sentTo}</strong>.
          Otvorite email i kliknite na link da aktivirate nalog.
        </p>
        <p className="text-sm opacity-70">
          Ne vidite email? Proverite spam folder. Link važi 1 sat; novi link
          dobijate kada pokušate da se prijavite.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4 w-full max-w-sm">
      {mode === "signup" && (
        <input
          name="name"
          placeholder="Ime"
          required
          minLength={2}
          className={input}
        />
      )}
      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        autoComplete="email"
        className={input}
      />
      <input
        name="password"
        type="password"
        placeholder="Lozinka"
        required
        minLength={8}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        className={input}
      />

      {state?.error && <p className="text-red-600 text-sm">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-8 py-3 rounded-md border border-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-60"
      >
        {pending
          ? "Sačekajte..."
          : mode === "login"
            ? "Prijavi se"
            : "Registruj se"}
      </button>

      <button
        type="button"
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
        className="text-sm underline"
      >
        {mode === "login"
          ? "Nemate nalog? Registrujte se"
          : "Već imate nalog? Prijavite se"}
      </button>
    </form>
  );
}
