import { auth } from "@/app/_lib/auth";
import { headers } from "next/headers";
import Link from "next/link";

async function ProfileImage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return null;

  return (
    <li key="profile_image">
      <Link href="/account" className="hover:text-accent-400 transition-colors">
        <img
          src={session.user.image || ""}
          alt="Profile"
          className="w-8 h-8 rounded-full"
        />
      </Link>
    </li>
  );
}

export default ProfileImage;
