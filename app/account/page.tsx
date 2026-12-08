import { Suspense } from "react";
import { headers } from "next/headers";
import SignOutButton from "@/app/_components/SignOutButton";
import { auth } from "@/app/_lib/auth";

async function AccountDetails() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <>
      <p>{session!.user.name}</p>
      <SignOutButton />
    </>
  );
}

export default function Page() {
  return (
    <div className="flex flex-col items-center gap-8">
      <h1>Your Account</h1>
      <Suspense fallback={<p>Učitavanje...</p>}>
        <AccountDetails />
      </Suspense>
    </div>
  );
}
