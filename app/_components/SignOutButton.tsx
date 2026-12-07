import { signOut } from "@/app/_lib/actions";

export default function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="px-6 py-3 rounded-md border border-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        Odjavi se
      </button>
    </form>
  );
}
