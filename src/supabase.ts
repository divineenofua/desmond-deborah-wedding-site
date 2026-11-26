import { createClient } from "@supabase/supabase-js";

export type WellWish = {
  id: string;
  name: string;
  message: string;
  image_url: string;
  created_at: string;
};

type Database = {
  public: {
    Tables: {
      well_wishes: {
        Row: WellWish;
        Insert: Pick<WellWish, "name" | "message" | "image_url"> & Partial<Pick<WellWish, "id" | "created_at">>;
        Update: Partial<WellWish>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;
  return createClient<Database>(url, anonKey);
}
