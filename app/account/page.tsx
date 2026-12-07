import SignOutButton from "@/app/_components/SignOutButton";

export default function Page() {
  return (
    <div className="flex flex-col items-center gap-8">
      <h1>Your Account</h1>
      <SignOutButton />
    </div>
  );
}
