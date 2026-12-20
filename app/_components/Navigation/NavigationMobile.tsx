"use client";

import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/solid";
import { ReactNode, useEffect, useState } from "react";
import { LinksType } from "./Navigation";
import Link from "next/link";

function NavigationMobile({
  links,
  children,
}: {
  links: LinksType[];
  children: ReactNode;
}) {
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
    <>
      <div className="flex items-center gap-4 md:hidden">
        {children}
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
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <ul
          id="mobile-menu"
          className="md:hidden absolute left-0 right-0 top-full z-50 flex flex-col bg-background border-b border-primary-900 shadow-lg"
          onClick={() => setIsOpen(false)}
        >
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
        </ul>
      )}
    </>
  );
}

export default NavigationMobile;
