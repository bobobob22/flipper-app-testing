"use client";

import { useActionState, useEffect, useRef } from "react";
import { Pencil, X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { updateDeal } from "@/actions/deals";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Field } from "@/components/forms";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";
import type { ActionResult } from "@/lib/types";
import type { Deal } from "@/lib/db/schema";

interface EditDealModalProps {
  deal: Deal;
  /** Tryb kompaktowy — ikona zamiast etykiety (np. na kartach deali). */
  compact?: boolean;
}

const TYPY_NIERUCHOMOSCI = Object.entries(PROPERTY_TYPE_LABELS) as [Deal["propertyType"], string][];

export function EditDealModal({ deal, compact = false }: EditDealModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [state, formAction, isPending] = useActionState<ActionResult, FormData>(
    updateDeal, 
    null
  );

  useEffect(() => {
    if (state?.success === true) dialogRef.current?.close();
  }, [state]);

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="rounded-md border border-border bg-popover p-1.5 text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground transition-colors"
          title="Edytuj ofertę"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      ) : (
        <Button variant="outline" onClick={() => dialogRef.current?.showModal()}>
          <Pencil className="h-3.5 w-3.5" />
          Edytuj ofertę
        </Button>
      )}

      <dialog
        ref={dialogRef}
        className="w-full max-w-lg rounded-xl border border-border bg-popover p-0 text-foreground backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">Edytuj ofertę</h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          action={formAction}
          className="flex flex-col gap-5 overflow-y-auto max-h-[75vh] px-6 py-5"
        >
          <input type="hidden" name="dealId" value={deal.id} />
          {state?.success === false && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {state.error}
            </div>
          )}
          {state?.success === true && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              Oferta zaktualizowana! AI ponownie przeanalizowała wynik.
            </div>
          )}

          {/* LOKALIZACJA */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Lokalizacja</p>
            <Field label="Ulica i numer *" name="address"  placeholder="ul. Marszałkowska 1" defaultValue={deal.address} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Miasto *"      name="city"    placeholder="Warszawa"     defaultValue={deal.city} />
              <Field label="Województwo *" name="state"   placeholder="Mazowieckie"  defaultValue={deal.state} />
            </div>
            <Field label="Kod pocztowy *" name="zipCode" placeholder="00-001"        defaultValue={deal.zipCode} />
          </section>

          <Separator />

          {/* SZCZEGÓŁY */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Szczegóły nieruchomości</p>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="propertyType">Typ nieruchomości *</Label>
              <select
                id="propertyType"
                name="propertyType"
                required
                defaultValue={deal.propertyType}
                className="flex h-9 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {TYPY_NIERUCHOMOSCI.map(([value, label]) => (
                  <option key={value} value={value} className="bg-popover">{label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Field label="Sypialnie"  name="bedrooms"  type="number" placeholder="3"  min="0"         defaultValue={deal.bedrooms ?? ""} />
              <Field label="Łazienki"   name="bathrooms" type="number" placeholder="2"  min="0" step="0.5" defaultValue={deal.bathrooms ? String(deal.bathrooms) : ""} />
              <Field label="Pow. m² 🤖" name="sqft"      type="number" placeholder="80" min="1"         defaultValue={deal.sqft ?? ""} />
            </div>
          </section>

          <Separator />

          {/* FINANSE */}
          <section className="flex flex-col gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Finanse (PLN)</p>
            <Field label="Cena wywoławcza (zł) *" name="askingPrice"    type="number" placeholder="450 000" min="1" defaultValue={deal.askingPrice} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Wartość ARV (zł)"   name="estimatedArv"   type="number" placeholder="600 000" min="0" defaultValue={deal.estimatedArv ?? ""} />
              <Field label="Koszt remontu (zł)" name="estimatedRehab" type="number" placeholder="50 000"  min="0" defaultValue={deal.estimatedRehab ?? ""} />
            </div>
          </section>

          {/* NOTATKI */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Notatki</Label>
            <Textarea id="notes" name="notes" rows={2} placeholder="Dodatkowe informacje…" defaultValue={deal.notes ?? ""} />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={() => dialogRef.current?.close()}>
              Anuluj
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <><Loader2 className="h-3.5 w-3.5 animate-spin" />Zapisywanie…</>
              ) : (
                "Zapisz zmiany"
              )}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
