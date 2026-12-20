import Link from "next/link";
import { LinksType } from "./Navigation";
import { Suspense } from "react";
import ProfileImage from "./ProfileImage";
import Cart from "../Cart";

function NavigationMobileOptions({ links }: { links: LinksType[] }) {
  return (
    <>
      {links.map(({ href, label }) => (
        <li key={href} className="border-t border-primary-900">
          <Link
            href={href}
            className="block px-4 sm:px-8 py-4 hover:bg-primary-900 hover:text-accent-400 transition-colors"
          >
            {label}
          </Link>
        </li>
      ))}
      <Suspense fallback={<li>Učitavanje...</li>}>
        <ProfileImage />
      </Suspense>
      <Cart />
    </>
  );
}

export default NavigationMobileOptions;
