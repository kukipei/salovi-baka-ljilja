import Link from "next/link";

export const metadata = {
  title: "Porudžbina primljena",
};

export default function Page() {
  return (
    <div className="max-w-4xl mx-auto flex flex-col items-start gap-6">
      <h1 className="text-4xl text-accent-400 font-medium">
        Hvala na porudžbini!
      </h1>
      <p className="text-lg text-primary-200">
        Vaša porudžbina je primljena. Plaćanje je pouzećem, a poštarinu plaćate
        kuriru.
      </p>
      <Link
        href="/scarves"
        className="bg-accent-500 px-6 py-4 text-primary-800 font-semibold hover:bg-accent-600 transition-colors"
      >
        Pogledaj šalove
      </Link>
    </div>
  );
}
