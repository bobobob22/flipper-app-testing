"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { label: "Wszystkie", value: "all" },
  { label: "Nowe", value: "new" },
  { label: "Gorące", value: "hot" },
  { label: "Analizowane", value: "analyzing" },
  { label: "Odrzucone", value: "passed" },
  { label: "Zamknięte", value: "closed" },
];

/**
 * Pasek filtrów dashboardu.
 *
 * Jak to działa:
 * - Stan lokalny (useState) trzyma bieżące wartości wpisane przez użytkownika.
 * - useEffect z debounce (400ms) synchronizuje stan lokalny z URL (searchParams).
 * - Zmiana URL powoduje refetch danych w Server Component (DashboardPage).
 * - useTransition oznacza nawigację jako nieblokującą — UI pozostaje responsywny.
 *
 * Uwaga: Ten komponent musi być owinięty w <Suspense> w komponencie nadrzędnym,
 * ponieważ useSearchParams() tego wymaga w Next.js 15.
 */
export function FilterSidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Stan lokalny — odzwierciedla aktualny URL przy inicjalizacji
  const [query, setQuery] = useState(searchParams.get("query") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [minSqft, setMinSqft] = useState(searchParams.get("minSqft") ?? "");
  const [maxSqft, setMaxSqft] = useState(searchParams.get("maxSqft") ?? "");

  const hasFilters =
    status !== "all" || query || minPrice || maxPrice || minSqft || maxSqft;

  /**
   * Buduje nowy URL z aktualnych wartości filtrów i nawiguje do niego.
   * Używamy router.replace (nie push), żeby nie zaśmiecać historii przeglądarki.
   * scroll: false zapobiega przewinięciu strony na górę po każdym filtrze.
   */
  function syncToUrl(overrides: Record<string, string> = {}) {
    const values = {
      status,
      query,
      minPrice,
      maxPrice,
      minSqft,
      maxSqft,
      ...overrides,
    };

    const p = new URLSearchParams();
    if (values.status && values.status !== "all") p.set("status", values.status);
    if (values.query.trim()) p.set("query", values.query.trim());
    if (values.minPrice) p.set("minPrice", values.minPrice);
    if (values.maxPrice) p.set("maxPrice", values.maxPrice);
    if (values.minSqft) p.set("minSqft", values.minSqft);
    if (values.maxSqft) p.set("maxSqft", values.maxSqft);

    const qs = p.toString();
    startTransition(() => {
      router.replace(qs ? `/dashboard?${qs}` : "/dashboard", { scroll: false });
    });
  }

  /**
   * Debounce: czekamy 400ms od ostatniej zmiany pola tekstowego/liczbowego
   * zanim zaktualizujemy URL. Zapobiega zbyt częstym nawigacjom podczas pisania.
   *
   * eslint-disable-next-line: syncToUrl jest celowo pominięte z zależności —
   * odświeżamy URL tylko gdy zmienią się wartości pól, nie gdy zmieni się sam
   * handler (który przebudowywałby się przy każdym renderze).
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      syncToUrl();
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, minPrice, maxPrice, minSqft, maxSqft, status]);

  function clearAll() {
    setStatus("all");
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setMinSqft("");
    setMaxSqft("");
    startTransition(() => {
      router.replace("/dashboard", { scroll: false });
    });
  }

  return (
    <aside
      className={cn(
        "w-56 flex-shrink-0 flex flex-col gap-5 transition-opacity",
        isPending && "opacity-50 pointer-events-none"
      )}
    >
      {/* Nagłówek */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <SlidersHorizontal className="h-4 w-4" />
          Filtry
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="h-3 w-3" />
            Wyczyść
          </button>
        )}
      </div>

      {/* Wyszukiwarka tekstowa */}
      <div className="flex flex-col gap-2">
        <Label>Szukaj</Label>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Adres, miasto…"
            className="pl-8"
          />
        </div>
      </div>

      <Separator />

      {/* Filtr statusu */}
      <div className="flex flex-col gap-2">
        <Label>Status oferty</Label>
        <div className="flex flex-col gap-1">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatus(opt.value)}
              className={cn(
                "flex items-center rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors",
                status === opt.value
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-300"
              )}
            >
              {status === opt.value && (
                <span className="mr-2 h-1.5 w-1.5 rounded-full bg-indigo-400" />
              )}
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Filtr ceny */}
      <div className="flex flex-col gap-2">
        <Label>Cena (PLN)</Label>
        <div className="flex flex-col gap-2">
          <Input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            min={0}
          />
          <Input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Maks"
            min={0}
          />
        </div>
      </div>

      <Separator />

      {/* Filtr powierzchni */}
      <div className="flex flex-col gap-2">
        <Label>Powierzchnia (m²)</Label>
        <div className="flex flex-col gap-2">
          <Input
            type="number"
            value={minSqft}
            onChange={(e) => setMinSqft(e.target.value)}
            placeholder="Min"
            min={0}
          />
          <Input
            type="number"
            value={maxSqft}
            onChange={(e) => setMaxSqft(e.target.value)}
            placeholder="Maks"
            min={0}
          />
        </div>
      </div>

      {/* Aktywne filtry — wizualna informacja */}
      {hasFilters && (
        <>
          <Separator />
          <Button
            variant="outline"
            size="sm"
            onClick={clearAll}
            className="w-full"
          >
            <X className="h-3.5 w-3.5" />
            Wyczyść filtry
          </Button>
        </>
      )}
    </aside>
  );
}
