import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Klient Supabase dla serwera (Server Components, Server Actions, Route Handlers).
 * Używa ciasteczek (cookies) do odczytu i zapisu sesji użytkownika.
 * Musi być async, bo `cookies()` w Next.js 15 jest asynchroniczne.
 */
export async function createSupabaseServer() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Błąd ignorowany celowo — cookies nie można ustawiać
            // z poziomu Server Component (tylko z middleware lub Route Handler).
          }
        },
      },
    }
  );
}
