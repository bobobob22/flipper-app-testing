import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * Pobiera ID aktualnie zalogowanego użytkownika z sesji Supabase.
 * Zwraca null, gdy brak aktywnej sesji (użytkownik niezalogowany).
 *
 * Używane we wszystkich Server Actions do izolacji danych (multi-tenancy).
 */
export async function getCurrentUserId(): Promise<string | null> {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}
