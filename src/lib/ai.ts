import { AI_AVERAGE_PRICE_PER_SQM } from "./constants";

/**
 * Silnik oceny nieruchomości oparty na analizie ceny za m².
 * Czysta funkcja — łatwa do unit-testowania, bez skutków ubocznych.
 *
 * Algorytm:
 *  - Cena ≥ 15% poniżej średniej → "Okazja"  (score 90-98)
 *  - Cena w przedziale ±15%      → "Rynkowa" (score 60-75)
 *  - Cena ≥ 15% powyżej średniej → "Ryzyko"  (score 10-54)
 */
export function analyzeDeal(
  askingPrice: number,
  sqft: number
): { aiScore: number; aiJustification: string } {
  const cenaZaM2 = Math.round(askingPrice / sqft);
  const roznicaProc =
    ((cenaZaM2 - AI_AVERAGE_PRICE_PER_SQM) / AI_AVERAGE_PRICE_PER_SQM) * 100;

  const fmt = (n: number) => new Intl.NumberFormat("pl-PL").format(n);
  const sredniaStr = fmt(AI_AVERAGE_PRICE_PER_SQM);
  const cenaStr    = fmt(cenaZaM2);

  if (roznicaProc <= -15) {
    const pct = Math.abs(roznicaProc).toFixed(1);
    return {
      aiScore: Math.min(98, 90 + Math.floor((Math.abs(roznicaProc) - 15) / 2)),
      aiJustification:
        `Potencjalna okazja! Cena za m² wynosi ${cenaStr} PLN, ` +
        `o ${pct}% poniżej średniej rynkowej (${sredniaStr} PLN/m²). ` +
        `Wysoki potencjał wzrostu wartości i korzystne warunki negocjacji.`,
    };
  }

  if (roznicaProc >= 15) {
    const pct = roznicaProc.toFixed(1);
    return {
      aiScore: Math.max(10, 55 - Math.floor(roznicaProc)),
      aiJustification:
        `Ryzykowna inwestycja. Cena za m² wynosi ${cenaStr} PLN, ` +
        `o ${pct}% powyżej średniej rynkowej (${sredniaStr} PLN/m²). ` +
        `Zalecana dokładna analiza lokalnego rynku przed podjęciem decyzji.`,
    };
  }

  const kierunek  = roznicaProc >= 0 ? "powyżej" : "poniżej";
  const roznicaAbs = Math.abs(roznicaProc).toFixed(1);
  return {
    aiScore: Math.round(75 - roznicaProc * 0.5),
    aiJustification:
      `Cena rynkowa. Cena za m² wynosi ${cenaStr} PLN, ` +
      `o ${roznicaAbs}% ${kierunek} średniej rynkowej (${sredniaStr} PLN/m²). ` +
      `Oferta wpisuje się w bieżące realia rynkowe.`,
  };
}
