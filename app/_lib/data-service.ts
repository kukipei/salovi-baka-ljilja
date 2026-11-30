import { cacheLife } from "next/cache";
import { supabase } from "./supabase";
import { ScarfType } from "@/app/_types/supabase";
import { notFound } from "next/navigation";

/////////////
// GET

export const getScarves = async function (): Promise<ScarfType[]> {
  "use cache";
  cacheLife("hours");

  const { data, error } = await supabase
    .from("scarves")
    .select("id, name, price, description, image")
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
