import NavigationDesktop from "@/app/_components/Navigation/NavigationDesktop";
import NavigationMobile from "@/app/_components/Navigation/NavigationMobile";
import ProfileImage from "./ProfileImage";
import Cart, { CartLink } from "../Cart";
import { Suspense } from "react";

export type LinksType = {
  href: string;
  label: string;
};

const links: LinksType[] = [
  { href: "/scarves", label: "Šalovi" },
  { href: "/about", label: "O nama" },
  { href: "/account", label: "Profil" },
];

export default function Navigation() {
  return (
    <nav className="text-xl flex items-center gap-4">
      <NavigationDesktop links={links} />
      <NavigationMobile links={links}>
        <Suspense fallback={<span>Učitavanje...</span>}>
          <ProfileImage />
        </Suspense>
        <Suspense fallback={<CartLink />}>
          <Cart />
        </Suspense>
      </NavigationMobile>
    </nav>
  );
}
