import EmailAuthForm from "@/app/_components/EmailAuthForm";
import SignInButton from "@/app/_components/SignInButton";

export const metadata = { title: "Login" };

export default function Page() {
  return (
    <div className="flex flex-col gap-8 mt-10 items-center">
      <h2 className="text-3xl font-semibold">Sign in to access your profile</h2>
      <EmailAuthForm />
      <p className="opacity-60">ili</p>
      <SignInButton />
    </div>
  );
}
