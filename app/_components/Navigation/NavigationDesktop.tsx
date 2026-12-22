import Link from "next/link";
import { Suspense } from "react";
import { LinksType } from "@/app/_components/Navigation/Navigation";
import ProfileImage from "@/app/_components/Navigation/ProfileImage";
import Cart, { CartLink } from "@/app/_components/Cart";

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
      <li>
        <Suspense fallback={<CartLink />}>
          <Cart />
        </Suspense>
      </li>
    </ul>
  );
}

export default NavigationDesktop;
