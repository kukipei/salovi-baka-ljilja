import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "./supabase";
import { ScarfType } from "@/app/_types/scarf";
import { notFound } from "next/navigation";

/////////////
// GET

export const getScarves = async function (): Promise<ScarfType[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("scarves");

  const { data, error } = await supabase
    .from("scarves")
    .select("id, name, price, description, image, is_sold")
    .order("id");

  if (error) {
    console.error(error);
    throw new Error("Scarves could not be loaded");
  }

  return data;
};

export async function getScarf(id: number): Promise<ScarfType | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("scarves");

  const { data, error } = await supabase
    .from("scarves")
    .select("*")
    .eq("id", id)
    .single();

  // For testing
  // await new Promise((res) => setTimeout(res, 1000));

  if (error) {
    console.error(error);
    notFound();
  }

  return data;
}

// Which of these scarves are still for sale. Not cached: used at checkout.
export async function getScarvesByCartIds(ids: number[]): Promise<number[]> {
  const { data, error } = await supabase
    .from("scarves")
    .select("id")
    .in("id", ids)
    .eq("is_sold", false);

  if (error) {
    console.error(error);
    throw new Error("Scarves could not be checked");
  }

  return data.map((scarf) => scarf.id);
}
