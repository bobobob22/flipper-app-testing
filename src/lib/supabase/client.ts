import { createBrowserClient } from "@supabase/ssr";

/**
 * Klient Supabase dla przeglądarki (używaj w komponentach "use client").
 * createBrowserClient() jest bezpieczny do wywoływania przy każdym renderze —
 * wewnętrznie utrzymuje singletona.
 */
export function createSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
