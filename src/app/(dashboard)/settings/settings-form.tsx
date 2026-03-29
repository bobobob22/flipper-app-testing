"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useTheme } from "next-themes";
import { Settings, MapPin, Bell, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { updateSettings } from "@/actions/settings";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserSettings } from "@/lib/db/schema";
import type { ActionResult } from "@/lib/types";

type SettingsResult = ActionResult<{ marketRegion: string }>;

const POLISH_CITIES = [
  "Warszawa", "Kraków", "Wrocław", "Poznań", "Gdańsk",
  "Łódź", "Katowice", "Lublin", "Białystok", "Rzeszów",
  "Toruń", "Bydgoszcz", "Szczecin", "Olsztyn", "Kielce",
];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (<><Loader2 className="h-3.5 w-3.5 animate-spin" />Zapisywanie…</>) : "Zapisz ustawienia"}
    </button>
  );
}

export function SettingsForm({ initialSettings }: { initialSettings: UserSettings }) {
  const [state, formAction] = useActionState<SettingsResult, FormData>(updateSettings, null);
  const { setTheme } = useTheme();

  /* Synchronizuj motyw z DB przy załadowaniu strony */
  useEffect(() => {
    if (initialSettings.theme) setTheme(initialSettings.theme);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-8 overflow-y-auto p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Ustawienia</h1>
        <p className="mt-1 text-sm text-muted-foreground">Skonfiguruj aplikację pod swoje potrzeby</p>
      </div>

      <form action={formAction} className="flex flex-col gap-6 max-w-xl">
        {state?.success === true && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            Ustawienia zapisane! Region:{" "}
            <strong className="ml-1 text-emerald-300">
              {(state as { success: true; data: { marketRegion: string } }).data?.marketRegion}
            </strong>
          </div>
        )}
        {state?.success === false && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {state.error}
          </div>
        )}

        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            Region rynku
          </div>
          <p className="text-xs text-muted-foreground -mt-2">
            Używany przez AI do kalibrowania analiz i porównań rynkowych
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="marketRegion">Miasto / Region</Label>
            <Input
              id="marketRegion"
              name="marketRegion"
              defaultValue={initialSettings.marketRegion ?? ""}
              placeholder="np. Warszawa"
              list="cities-list"
              required
            />
            <datalist id="cities-list">
              {POLISH_CITIES.map((city) => <option key={city} value={city} />)}
            </datalist>
            <p className="text-[11px] text-muted-foreground/60">Wpisz dowolne miasto lub wybierz z listy</p>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Bell className="h-4 w-4 text-primary" />
            Powiadomienia
          </div>
          <label className="flex cursor-pointer items-start gap-3">
            <div className="relative mt-0.5">
              <input type="checkbox" name="notificationsEnabled" defaultChecked={initialSettings.notificationsEnabled ?? true} className="peer sr-only" />
              <div className="h-5 w-9 rounded-full bg-secondary transition-colors peer-checked:bg-primary" />
              <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
            </div>
            <div>
              <p className="text-sm text-foreground">Włącz powiadomienia</p>
              <p className="text-xs text-muted-foreground">Alerty AI o nowych okazjach i zmianach statusu ofert</p>
            </div>
          </label>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Settings className="h-4 w-4 text-primary" />
            Wygląd
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="theme">Motyw</Label>
            <select
              id="theme"
              name="theme"
              defaultValue={initialSettings.theme ?? "dark"}
              onChange={(e) => setTheme(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors"
            >
              <option value="dark"  className="bg-popover">Ciemny (domyślny)</option>
              <option value="light" className="bg-popover">Jasny</option>
            </select>
          </div>
        </section>

        <div className="flex justify-end">
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
