import { redirect } from "next/navigation";

/**
 * Strona główna "/" — przekierowuje na /dashboard.
 * Middleware obsłuży niezalogowanych (→ /login) i zalogowanych (→ /dashboard).
 */
export default function HomePage() {
  redirect("/dashboard");
}
