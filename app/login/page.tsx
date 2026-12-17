import { Suspense } from "react";
import { redirect } from "next/navigation";
import EmailAuthForm from "@/app/_components/EmailAuthForm";
import SignInButton from "@/app/_components/SignInButton";
import { getSession } from "@/app/_lib/session";
import { oauthErrorMessage } from "@/app/_lib/auth-errors";

export const metadata = { title: "Login" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

// Real session check (not just the cookie), so a stale cookie can't cause
// a redirect loop between /login and /account.
async function RedirectIfSignedIn() {
  if (await getSession()) redirect("/account");
  return null;
}

// A failed Google sign-in or a bad email verification link ends up here as /login?error=<code>
async function GoogleError({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  const code = Array.isArray(error) ? error[0] : error;
  if (!code) return null;

  return <p className="text-red-600 text-sm">{oauthErrorMessage(code)}</p>;
}

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="flex flex-col gap-8 mt-10 items-center">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <h2 className="text-3xl font-semibold">Sign in to access your profile</h2>
      <Suspense fallback={null}>
        <GoogleError searchParams={searchParams} />
      </Suspense>
      <EmailAuthForm />
      <p className="opacity-60">ili</p>
      <SignInButton />
    </div>
  );
}
