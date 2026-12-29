import type { ReactNode } from "react";
import Header from "@/app/_components/Header";

// Every page except the admin area. app/not-found.tsx uses it too.
export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header>
        <Header />
      </header>
      <div className="flex-1 px-8 py-12">
        <main className="max-w-7xl mx-auto">{children}</main>
      </div>
    </>
  );
}
