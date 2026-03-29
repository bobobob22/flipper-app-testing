"use client";

import { useActionState, useEffect, useRef } from "react";
import { Plus, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createDeal } from "@/actions/deals";
import type { ActionResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Field } from "@/components/forms";

const TYPY_NIERUCHOMOSCI = [
  { value: "single_family", label: "Dom jednorodzinny" },
  { value: "multi_family",  label: "Dom wielorodzinny" },
  { value: "condo",         label: "Apartament / Kawalerka" },
  { value: "townhouse",     label: "Szeregowiec" },
  { value: "land",          label: "Działka" },
];

export function AddDealModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef   = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    createDeal,
    null
  );

  useEffect(() => {
    if (state?.success === true) {
      dialogRef.current?.close();
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <>
      <Button onClick={() => dialogRef.current?.showModal()}>
        <Plus className="h-3.5 w-3.5" />
        Dodaj nową ofertę
      </Button>

      <dialog
        ref={dialogRef}
        className="w-full max-w-lg rounded-xl border border-border bg-popover p-0 text-foreground backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        {/* Nagłówek */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">Dodaj nową ofertę</h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          ref={formRef}
          action={formAction}
          className="flex flex-col gap-5 overflow-y-auto max-h-[75vh] px-6 py-5"
        >
          {state?.success === false && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {state.error}
            </div>
          )}
          {state?.success === true && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              Oferta dodana! AI właśnie ją analizuje…
            </div>
          )}

          {/* LOKALIZACJA */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
              Lokalizacja
            </p>
            <Field label="Ulica i numer *" name="address" placeholder="ul. Marszałkowska 1" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Miasto *"       name="city"  placeholder="Warszawa" />
              <Field label="Województwo *"  name="state" placeholder="Mazowieckie" />
            </div>
            <Field label="Kod pocztowy *" name="zipCode" placeholder="00-001" />
          </section>

          <Separator />

          {/* SZCZEGÓŁY */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
              Szczegóły nieruchomości
            </p>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="propertyType">Typ nieruchomości *</Label>
              <select
                id="propertyType"
                name="propertyType"
                required
                defaultValue=""
                className="flex h-9 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring"
              >
                <option value="" disabled className="bg-popover">Wybierz typ…</option>
                {TYPY_NIERUCHOMOSCI.map((t) => (
                  <option key={t.value} value={t.value} className="bg-popover">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Field label="Sypialnie"  name="bedrooms"  type="number" placeholder="3"  min="0" />
              <Field label="Łazienki"   name="bathrooms" type="number" placeholder="2"  min="0" step="0.5" />
              <Field label="Pow. m² 🤖" name="sqft"      type="number" placeholder="80" min="1" />
            </div>
          </section>

          <Separator />

          {/* FINANSE */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
              Finanse (PLN)
            </p>
            <Field label="Cena wywoławcza (zł) *" name="askingPrice"    type="number" placeholder="450 000" min="1" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Wartość ARV (zł)"  name="estimatedArv"   type="number" placeholder="600 000" min="0" />
              <Field label="Koszt remontu (zł)" name="estimatedRehab" type="number" placeholder="50 000"  min="0" />
            </div>
          </section>

          {/* NOTATKI */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Notatki</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={2}
              placeholder="Dodatkowe informacje o ofercie…"
            />
          </div>

          {/* PRZYCISKI */}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => dialogRef.current?.close()}
            >
              Anuluj
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analizowanie przez AI…
                </>
              ) : (
                "Dodaj ofertę"
              )}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}

