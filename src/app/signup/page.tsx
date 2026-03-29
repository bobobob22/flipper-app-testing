"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BotMessageSquare, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Walidacja po stronie klienta
    if (password.length < 6) {
      setError("Hasło musi mieć co najmniej 6 znaków.");
      return;
    }
    if (password !== confirm) {
      setError("Hasła nie są zgodne.");
      return;
    }

    setLoading(true);
    const supabase = createSupabaseBrowser();

    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Po rejestracji Supabase wysyła email weryfikacyjny.
        // W trybie dev możesz wyłączyć weryfikację w:
        // Supabase Dashboard → Authentication → Email → "Confirm email" OFF
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });

    setLoading(false);

    if (authError) {
      if (authError.message.includes("already registered")) {
        setError("Ten adres email jest już zarejestrowany.");
      } else {
        setError("Błąd rejestracji: " + authError.message);
      }
    } else {
      // Pokazujemy komunikat sukcesu — użytkownik musi sprawdzić email
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07070d] p-4">
        <div className="w-full max-w-sm text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 mx-auto mb-4">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
          </div>
          <h1 className="text-xl font-bold text-white">Sprawdź swoją skrzynkę</h1>
          <p className="mt-2 text-sm text-slate-400">
            Wysłaliśmy link potwierdzający na adres{" "}
            <span className="text-white font-medium">{email}</span>.
            Kliknij w link, aby aktywować konto.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex h-9 items-center justify-center rounded-lg border border-white/[0.08] px-4 text-sm text-slate-300 hover:bg-white/[0.04] transition-colors"
          >
            Wróć do logowania
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#07070d] p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <BotMessageSquare className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Utwórz konto</h1>
            <p className="mt-1 text-sm text-slate-500">
              Dołącz do AI Skauta Nieruchomości
            </p>
          </div>
        </div>

        {/* Formularz */}
        <form
          onSubmit={handleSignup}
          className="flex flex-col gap-4 rounded-xl border border-white/[0.06] bg-white/[0.03] p-6"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-slate-400">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="jan@firma.pl"
              className="h-10 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-slate-400">
              Hasło
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="Minimum 6 znaków"
              className="h-10 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm" className="text-sm font-medium text-slate-400">
              Powtórz hasło
            </label>
            <input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
              className="h-10 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Rejestrowanie…
              </>
            ) : (
              "Utwórz konto"
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          Masz już konto?{" "}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors">
            Zaloguj się
          </Link>
        </p>
      </div>
    </div>
  );
}
