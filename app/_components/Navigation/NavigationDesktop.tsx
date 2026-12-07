import Link from "next/link";
import { LinksType } from "./Navigation";
import ProfileImage from "@/app/_components/Navigation/ProfileImage";
import { Suspense } from "react";

async function NavigationDesktop({ links }: { links: LinksType[] }) {
  return (
    <ul className="hidden md:flex md:gap-10 lg:gap-16 items-center">
      {links.map(({ href, label }) => (
        <li key={href}>
          <Link href={href} className="hover:text-accent-400 transition-colors">
            {label}
          </Link>
        </li>
      ))}
      <Suspense fallback={<li>Učitavanje...</li>}>
        <ProfileImage />
      </Suspense>
    </ul>
  );
}

export default NavigationDesktop;
