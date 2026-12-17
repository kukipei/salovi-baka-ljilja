"use client";

import { useActionState, useState } from "react";
import { signInWithEmail, signUpWithEmail } from "@/app/_lib/actions";

const input =
  "w-full px-4 py-3 rounded-md border border-foreground bg-transparent";

// Only the form UI lives here: sign-in and sign-up run in server actions.
export default function EmailAuthForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, pending] = useActionState(
    mode === "login" ? signInWithEmail : signUpWithEmail,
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
