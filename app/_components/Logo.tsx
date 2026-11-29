import Image from "next/image";
import Link from "next/link";

import logo from "@/public/logo.png";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3 sm:gap-4 z-10">
      <Image
        src={logo}
        height="60"
        quality={100}
        width="60"
        alt="Baka Ljiljini Salovi Logo"
      />
      <span className="text-lg sm:text-xl font-semibold text-primary-100">
        Baka Ljiljini šalovi
      </span>
    </Link>
  );
}
