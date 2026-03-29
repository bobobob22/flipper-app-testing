import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, MapPin, Bed, Bath, Maximize2, TrendingUp, DollarSign,
  BrainCircuit, StickyNote, Building2, CalendarDays,
} from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { queryDeal } from "@/services/deals.service";
import { DealDetailActions } from "./deal-actions";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { APP_ROUTES, DEAL_STATUS_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/constants";

// ── Wynik AI ──────────────────────────────────────────────────────────────────

function AiScoreRing({ score }: { score: number }) {
  const radius       = 52;
  const circumference = 2 * Math.PI * radius;
  const progressLength = (score / 100) * circumference;
  const color  = score >= 80 ? "#10b981" : score >= 60 ? "#6366f1" : score >= 40 ? "#f59e0b" : "#ef4444";
  const label  = score >= 80 ? "Doskonały" : score >= 60 ? "Dobry" : score >= 40 ? "Neutralny" : "Ryzykowny";

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-4">
      <div className="relative h-32 w-32">
        <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90" aria-hidden>
          <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
          <circle cx="64" cy="64" r={radius} fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={`${progressLength} ${circumference}`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-foreground">{score}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">/ 100</span>
        </div>
      </div>
      <p className="text-sm font-medium" style={{ color }}>{label}</p>
    </div>
  );
}

// ── Rekomendacja ─────────────────────────────────────────────────────────────

function getRekomendacja(score: number) {
  if (score >= 80) return { label: "Okazja Inwestycyjna", opis: "Ta nieruchomość wykazuje wyjątkowy potencjał. Cena poniżej rynkowej i korzystne parametry finansowe — warto działać szybko.", badgeVariant: "success" as const, gradientClass: "from-emerald-500/10 to-transparent", borderClass: "border-emerald-500/20" };
  if (score >= 60) return { label: "Dobra Oferta",         opis: "Solidna nieruchomość z dobrymi parametrami inwestycyjnymi. Wartość w przedziale rynkowym z potencjałem wzrostu.",          badgeVariant: "info"    as const, gradientClass: "from-indigo-500/10 to-transparent",  borderClass: "border-indigo-500/20" };
  if (score >= 40) return { label: "Neutralna",            opis: "Parametry nieruchomości zbliżone do rynkowych. Wymagana szczegółowa analiza lokalizacji i trendów przed podjęciem decyzji.", badgeVariant: "warning" as const, gradientClass: "from-amber-500/10 to-transparent",  borderClass: "border-amber-500/20" };
  return            { label: "Ryzykowna Inwestycja",        opis: "Wyższe ryzyko inwestycyjne. Cena powyżej wartości rynkowej lub niekorzystne wskaźniki finansowe. Zalecana ostrożność.",      badgeVariant: "danger"  as const, gradientClass: "from-red-500/10 to-transparent",    borderClass: "border-red-500/20" };
}

// ── Wiersz danych ─────────────────────────────────────────────────────────────

function DataRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number | null }) {
  if (!value) return null;
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="h-3.5 w-3.5" />{label}</div>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

// ── Strona szczegółów ─────────────────────────────────────────────────────────

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dealId  = Number(id);
  if (isNaN(dealId)) notFound();

  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const d = await queryDeal(user!.id, dealId);
  if (!d) notFound();

  const equity       = d.estimatedArv && d.estimatedRehab ? d.estimatedArv - d.askingPrice - d.estimatedRehab : null;
  const rekomendacja = d.aiScore ? getRekomendacja(d.aiScore) : null;

  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href={APP_ROUTES.dashboard} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Wróć do listy ofert
        </Link>
        <DealDetailActions deal={d} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Lokalizacja + Cena */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="h-4 w-4 text-primary" />
                  <Badge variant={d.status as keyof typeof DEAL_STATUS_LABELS}>
                    {DEAL_STATUS_LABELS[d.status]}
                  </Badge>
                </div>
                <h1 className="text-xl font-bold text-foreground leading-tight">{d.address}</h1>
                <p className="text-sm text-muted-foreground mt-0.5">{d.city}, {d.state} {d.zipCode}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold text-foreground">{formatCurrency(d.askingPrice)}</p>
                {d.estimatedArv && <p className="text-xs text-muted-foreground mt-0.5">ARV: {formatCurrency(d.estimatedArv)}</p>}
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-3">
            <Separator className="mb-4" />
            <div className="grid grid-cols-2 gap-x-8">
              <div>
                <DataRow icon={Building2}  label="Typ nieruchomości" value={PROPERTY_TYPE_LABELS[d.propertyType]} />
                <DataRow icon={Bed}         label="Sypialnie"         value={d.bedrooms} />
                <DataRow icon={Bath}        label="Łazienki"          value={d.bathrooms ? String(d.bathrooms) : null} />
                <DataRow icon={Maximize2}   label="Powierzchnia"      value={d.sqft ? `${formatNumber(d.sqft)} m²` : null} />
              </div>
              <div>
                <DataRow icon={DollarSign}  label="Koszt remontu"     value={d.estimatedRehab ? formatCurrency(d.estimatedRehab) : null} />
                <DataRow icon={TrendingUp}  label="Potencjalny zysk"  value={equity ? formatCurrency(equity) : null} />
                <DataRow icon={CalendarDays} label="Dodano"
                  value={new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.createdAt))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wynik AI */}
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-full">
            {d.aiScore !== null ? (
              <AiScoreRing score={d.aiScore} />
            ) : (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <BrainCircuit className="h-10 w-10 text-muted-foreground/20" />
                <p className="text-sm text-muted-foreground">Brak analizy AI</p>
                <p className="text-xs text-muted-foreground/40">Podaj powierzchnię przy dodawaniu oferty</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rekomendacja */}
        {rekomendacja && (
          <div className={`lg:col-span-3 rounded-xl border bg-gradient-to-r ${rekomendacja.gradientClass} ${rekomendacja.borderClass} p-5`}>
            <div className="flex items-start gap-4">
              <BrainCircuit className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Rekomendacja Skauta</p>
                  <Badge variant={rekomendacja.badgeVariant}>{rekomendacja.label}</Badge>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">{rekomendacja.opis}</p>
              </div>
            </div>
          </div>
        )}

        {/* Parametry */}
        <Card>
          <CardHeader><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Parametry</p></CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col divide-y divide-border">
              <DataRow icon={Building2} label="Typ"        value={PROPERTY_TYPE_LABELS[d.propertyType]} />
              <DataRow icon={Bed}        label="Sypialnie"  value={d.bedrooms} />
              <DataRow icon={Bath}       label="Łazienki"   value={d.bathrooms ? String(d.bathrooms) : null} />
              <DataRow icon={Maximize2}  label="Pow."       value={d.sqft ? `${formatNumber(d.sqft)} m²` : null} />
            </div>
          </CardContent>
        </Card>

        {/* Wskaźniki finansowe */}
        <Card className="lg:col-span-2">
          <CardHeader><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Wskaźniki finansowe</p></CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-4">
              <FinancialTile label="Cena zakupu"      value={formatCurrency(d.askingPrice)} />
              {d.estimatedArv  && <FinancialTile label="Wartość ARV"   value={formatCurrency(d.estimatedArv)} />}
              {d.estimatedRehab && <FinancialTile label="Koszt remontu" value={formatCurrency(d.estimatedRehab)} className="text-amber-400" />}
              {equity !== null  && <FinancialTile label="Potencjalny zysk" value={formatCurrency(equity)} className={equity >= 0 ? "text-emerald-400" : "text-destructive"} />}
              {d.capRate  && <FinancialTile label="Stopa kapit."    value={`${Number(d.capRate).toFixed(1)}%`}    icon={<TrendingUp className="h-4 w-4 text-emerald-400 inline mr-1" />} />}
              {d.cashOnCash && <FinancialTile label="Zwrot gotówkowy" value={`${Number(d.cashOnCash).toFixed(1)}%`} icon={<TrendingUp className="h-4 w-4 text-emerald-400 inline mr-1" />} />}
            </div>
          </CardContent>
        </Card>

        {/* Analiza AI */}
        {d.aiJustification && (
          <Card className="lg:col-span-3">
            <CardHeader><div className="flex items-center gap-2"><BrainCircuit className="h-4 w-4 text-primary" /><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Analiza AI</p></div></CardHeader>
            <CardContent className="pt-0"><p className="text-sm text-foreground/80 leading-relaxed">{d.aiJustification}</p></CardContent>
          </Card>
        )}

        {/* Notatki */}
        {d.notes && (
          <Card className="lg:col-span-3">
            <CardHeader><div className="flex items-center gap-2"><StickyNote className="h-4 w-4 text-muted-foreground" /><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Notatki</p></div></CardHeader>
            <CardContent className="pt-0"><p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{d.notes}</p></CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function FinancialTile({ label, value, className, icon }: { label: string; value: string; className?: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3">
      <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wide">{label}</p>
      <p className={`mt-1 text-lg font-bold text-foreground ${className ?? ""}`}>{icon}{value}</p>
    </div>
  );
}
