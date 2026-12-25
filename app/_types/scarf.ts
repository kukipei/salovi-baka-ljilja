import type { Tables } from "./supabase";

export type ScarfType = Omit<Tables<"scarves">, "created_at" | "updated_at">;
