import { Suspense } from "react";
import Link from "next/link";
import SignOutButton from "@/app/_components/SignOutButton";
import { requireSession } from "@/app/_lib/session";

async function AccountDetails() {
  const session = await requireSession();

  return (
    <>
      <p>{session.user.name}</p>
      {session.user.role === "admin" && (
        <Link href="/admin" className="hover:text-accent-400 transition-colors">
          Admin panel
        </Link>
      )}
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
