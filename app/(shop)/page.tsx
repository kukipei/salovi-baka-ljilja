import Image from "next/image";
import Link from "next/link";
import bg from "@/public/bg.png";

export default function Home() {
  return (
    <main className="mt-24">
      <Image
        src={bg}
        fill
        placeholder="blur"
        quality={80}
        alt="Ručno pleteni šalovi u korpi, klupko vunice i šolja čaja na drvenom stolu"
        className="object-cover object-top"
      />

      <div className="relative z-10 text-center">
        <h1 className="text-8xl text-primary-50 mb-10 tracking-tight font-normal">
          Baka Liljini šalovi
        </h1>
        <Link
          href="/scarves"
          className="bg-accent-500 px-8 py-6 text-primary-800 text-lg font-semibold hover:bg-accent-600 transition-all"
        >
          Ručno radjeni šalovi
        </Link>
      </div>
    </main>
  );
}
