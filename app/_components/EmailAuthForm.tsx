"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/_lib/auth-client";
import { emailAuthErrorMessage } from "@/app/_lib/auth-errors";

type FormState = { error?: string } | undefined;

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

      // Sign-up also signs the user in (autoSignIn is on by default)
      const { error } =
        mode === "login"
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({ name, email, password });

      if (error) return { error: emailAuthErrorMessage(error) };

      router.replace("/account");
      router.refresh(); // re-render server components (nav avatar) with the new session
      return undefined;
    },
    undefined,
  );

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
