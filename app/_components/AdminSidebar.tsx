import Link from "next/link";
import SignOutButton from "@/app/_components/SignOutButton";

// Admin pages: add a link here for every new page in app/admin
const links = [
  { href: "/admin", label: "Korisnici" },
  { href: "/admin/scarves", label: "Šalovi" },
];

export default function AdminSidebar() {
  return (
    <aside className="flex flex-wrap items-center justify-between gap-4 border-b border-primary-900 px-8 py-5 lg:w-60 lg:shrink-0 lg:flex-col lg:flex-nowrap lg:items-start lg:justify-start lg:gap-8 lg:border-r lg:border-b-0 lg:py-12">
      <nav aria-label="Admin">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg lg:flex-col lg:gap-4">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="hover:text-accent-400 transition-colors"
              >
                {label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/" className="hover:text-accent-400 transition-colors">
              Nazad u prodavnicu
            </Link>
          </li>
        </ul>
      </nav>
      <SignOutButton />
    </aside>
  );
}
