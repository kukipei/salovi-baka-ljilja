"use client";

import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { useEffect, useState } from "react";

const links = [
  { href: "/scarves", label: "Šalovi" },
  { href: "/about", label: "O nama" },
  { href: "/account", label: "Profil" },
];

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <nav className="text-xl">
      {/* Desktop */}
      <ul className="hidden md:flex md:gap-10 lg:gap-16 items-center">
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
      </ul>

      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        aria-label={isOpen ? "Zatvori meni" : "Otvori meni"}
        className="md:hidden p-2 -mr-2 hover:text-accent-400 transition-colors"
      >
        {isOpen ? (
          <XMarkIcon className="h-7 w-7" />
        ) : (
          <Bars3Icon className="h-7 w-7" />
        )}
      </button>

      {/* Mobile menu */}
      {isOpen && (
        <ul
          id="mobile-menu"
          className="md:hidden absolute left-0 right-0 top-full z-50 flex flex-col bg-background border-b border-primary-900 shadow-lg"
        >
          {links.map(({ href, label }) => (
            <li key={href} className="border-t border-primary-900">
              <Link
                href={href}
                onClick={() => setIsOpen(false)}
                className="block px-4 sm:px-8 py-4 hover:bg-primary-900 hover:text-accent-400 transition-colors"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
