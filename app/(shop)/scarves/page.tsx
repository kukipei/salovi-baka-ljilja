import ScarfList from "@/app/_components/ScarfList";
import { Suspense } from "react";

export const metadata = {
  title: "Šalovi",
};

export default async function Page() {
  return (
    <div>
      <h1 className="text-4xl mb-5 text-accent-400 font-medium">
        Ručno radjeni šalovi
      </h1>
      <p className="text-primary-200 text-lg mb-10">
        Dobro došli u svet ručno rađenih šalova, gde se ljubav prema detaljima,
        kreativnost i kvalitet spajaju u jedinstvene modne komade. Svaki šal
        izrađen je sa posebnom pažnjom i posvećenošću, kako bi vam pružio
        toplinu, udobnost i poseban stil. Otkrijte našu kolekciju unikatnih
        šalova i pronađite savršen dodatak koji će istaći vašu ličnost i
        ulepšati svaki dan.
      </p>
      <Suspense>
        <ScarfList />
      </Suspense>
    </div>
  );
}
