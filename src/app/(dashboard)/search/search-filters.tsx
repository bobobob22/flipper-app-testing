"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useTransition, useState, useEffect } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { APP_ROUTES, STATUS_FILTER_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SearchFilters() {
  const router = useRouter();
  const sp = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState(false);

  const [q,        setQ]        = useState(sp.get("q")        ?? "");
  const [city,     setCity]     = useState(sp.get("city")     ?? "");
  const [status,   setStatus]   = useState(sp.get("status")   ?? "all");
  const [minPrice, setMinPrice] = useState(sp.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") ?? "");
  const [minSqft,  setMinSqft]  = useState(sp.get("minSqft")  ?? "");
  const [maxSqft,  setMaxSqft]  = useState(sp.get("maxSqft")  ?? "");

  const hasFilters = q || city || status !== "all" || minPrice || maxPrice || minSqft || maxSqft;

  function buildUrl(overrides: Record<string, string> = {}) {
    const vals = { q, city, status, minPrice, maxPrice, minSqft, maxSqft, ...overrides };
    const p = new URLSearchParams();
    if (vals.q)                                   p.set("q",        vals.q);
    if (vals.city)                                p.set("city",     vals.city);
    if (vals.status && vals.status !== "all")     p.set("status",   vals.status);
    if (vals.minPrice)                            p.set("minPrice", vals.minPrice);
    if (vals.maxPrice)                            p.set("maxPrice", vals.maxPrice);
    if (vals.minSqft)                             p.set("minSqft",  vals.minSqft);
    if (vals.maxSqft)                             p.set("maxSqft",  vals.maxSqft);
    const qs = p.toString();
    return qs ? `${APP_ROUTES.search}?${qs}` : APP_ROUTES.search;
  }

  useEffect(() => {
    const t = setTimeout(() => {
      startTransition(() => router.replace(buildUrl(), { scroll: false }));
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, city, status, minPrice, maxPrice, minSqft, maxSqft]);

  function clearAll() {
    setQ(""); setCity(""); setStatus("all");
    setMinPrice(""); setMaxPrice(""); setMinSqft(""); setMaxSqft("");
    startTransition(() => router.replace(APP_ROUTES.search, { scroll: false }));
  }

  return (
    <div className={cn(
      "flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-opacity",
      isPending && "opacity-60 pointer-events-none"
    )}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-48 flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Szukaj po adresie…" className="pl-9" />
        </div>
        <div className="min-w-36">
          <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Miasto" />
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
            expanded
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:border-border/70 hover:text-foreground"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Zaawansowane
        </button>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="ml-auto flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Wyczyść
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {STATUS_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setStatus(opt.value)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              status === opt.value
                ? "border-primary/30 bg-primary/15 text-primary"
                : "border-border text-muted-foreground hover:border-border/70 hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {expanded && (
        <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 sm:grid-cols-4">
          {[
            { label: "Cena min (zł)",    val: minPrice, set: setMinPrice, ph: "0" },
            { label: "Cena maks (zł)",   val: maxPrice, set: setMaxPrice, ph: "∞" },
            { label: "Metraż min (m²)",  val: minSqft,  set: setMinSqft,  ph: "0" },
            { label: "Metraż maks (m²)", val: maxSqft,  set: setMaxSqft,  ph: "∞" },
          ].map(({ label, val, set, ph }) => (
            <div key={label} className="flex flex-col gap-1">
              <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                {label}
              </label>
              <Input type="number" value={val} onChange={(e) => set(e.target.value)} placeholder={ph} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
