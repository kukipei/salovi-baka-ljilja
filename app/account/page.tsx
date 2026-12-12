import { Suspense } from "react";
import SignOutButton from "@/app/_components/SignOutButton";
import { requireSession } from "@/app/_lib/session";

async function AccountDetails() {
  const session = await requireSession();

  return (
    <>
      <p>{session.user.name}</p>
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
