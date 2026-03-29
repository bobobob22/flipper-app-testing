import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Łączy klasy Tailwind, rozwiązując konflikty (np. bg-red vs bg-blue). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formatuje liczbę jako kwotę w PLN.
 *
 * Używa ZAWSZE locale "pl-PL" (hardkodowane), żeby wynik był identyczny
 * na serwerze i w przeglądarce — zapobiega błędom hydratacji React.
 *
 * Przykład: 450000 → "450 000 zł"
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formatuje liczbę z separatorem tysięcy.
 *
 * Używa ZAWSZE locale "pl-PL" — zapobiega błędom hydratacji.
 * Zastępuje .toLocaleString() bez argumentu, które używa locale systemowego.
 *
 * Przykład: 1840 → "1 840"
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pl-PL").format(value);
}

/**
 * Formatuje zmianę procentową ze znakiem + lub -.
 *
 * Przykład: 12.5 → "+12.5%",  -2.1 → "-2.1%"
 */
export function formatPercent(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}
