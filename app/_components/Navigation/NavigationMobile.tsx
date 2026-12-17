"use client";

import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/solid";
import { ReactNode, useEffect, useState } from "react";

function NavigationMobile({ children }: { children: ReactNode }) {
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
          onClick={() => setIsOpen(false)}
        >
          {children}
        </ul>
      )}
    </>
  );
}

export default NavigationMobile;
