import NavigationDesktop from "@/app/_components/Navigation/NavigationDesktop";
import NavigationMobile from "@/app/_components/Navigation/NavigationMobile";
import NavigationMobileOptions from "./NavigationMobileOptions";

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
    <nav className="text-xl">
      <NavigationDesktop links={links} />
      <NavigationMobile>
        <NavigationMobileOptions links={links} />
      </NavigationMobile>
    </nav>
  );
}
