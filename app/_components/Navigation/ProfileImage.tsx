import { UserCircleIcon } from "@heroicons/react/24/solid";
import { getSession } from "@/app/_lib/session";
import Link from "next/link";

async function ProfileImage() {
  const session = await getSession();

  if (!session) return null;

  return (
    <li key="profile_image">
      <Link
        href="/account"
        aria-label="Profil"
        className="hover:text-accent-400 transition-colors"
      >
        {session.user.image ? (
          <img
            src={session.user.image}
            alt="Profile"
            className="w-8 h-8 rounded-full"
          />
        ) : (
          // email/password users have no picture
          <UserCircleIcon className="w-8 h-8" />
        )}
      </Link>
    </li>
  );
}

export default ProfileImage;
