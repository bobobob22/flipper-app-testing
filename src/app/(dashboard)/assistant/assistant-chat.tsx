"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Stats {
  totalDeals: number;
  hotDeals: number;
  totalValue: number;
  cities: string[];
  avgScore: number | null;
}

interface Message {
  role: "assistant" | "user";
  content: string;
  ts: number;
}

function buildGreeting(stats: Stats): string {
  if (stats.totalDeals === 0) {
    return "Cześć! Jestem Twoim asystentem AI 👋\n\nWygląda na to, że nie masz jeszcze żadnych ofert. Dodaj pierwszą nieruchomość, a pomogę Ci ocenić jej potencjał inwestycyjny i porównać z rynkiem.";
  }
  const cityList = stats.cities.length > 0 ? stats.cities.join(", ") : "różnych miastach";
  const valueM = (stats.totalValue / 1_000_000).toFixed(1);
  return `Cześć! Przeanalizowałem Twój portfel 📊\n\n**Masz ${stats.totalDeals} ofert** o łącznej wartości **${valueM} mln zł** w ${cityList}.\n\n${stats.hotDeals > 0 ? `🔥 **${stats.hotDeals} ofert** ma status "Gorąca" — to okazje wymagające szybkiej decyzji!` : "Na razie brak ofert ze statusem Gorąca."}\n\nŚredni wynik AI to **${stats.avgScore ?? "—"}** punktów. Spytaj mnie o cokolwiek — analizuję trendy, ryzyka i potencjał każdej oferty.`;
}

function getSimulatedResponse(question: string, stats: Stats): string {
  const q = question.toLowerCase();

  if (q.includes("gorąc") || q.includes("hot") || q.includes("okazja")) {
    if (stats.hotDeals === 0)
      return "Aktualnie żadna z Twoich ofert nie ma statusu **Gorąca**. Warto przejrzeć oferty z niskim stosunkiem ceny do ARV — to typowe okazje inwestycyjne.";
    return `Masz **${stats.hotDeals} gorących ofert**. Gorący status nadawany jest ofertom, których cena za m² jest co najmniej 15% poniżej średniej rynkowej. Priorytetem powinny być te z najwyższym AI Score — działaj szybko, zanim ktoś inny je przejmie!`;
  }

  if (q.includes("wartość") || q.includes("portfel") || q.includes("wart")) {
    const valueM = (stats.totalValue / 1_000_000).toFixed(2);
    return `Łączna wartość Twojego portfela to **${valueM} mln zł**. Przy aktualnym rozkładzie ofert i zakładanym wzroście wartości nieruchomości o ~5% rocznie, za rok portfel może być wart nawet **${((stats.totalValue * 1.05) / 1_000_000).toFixed(2)} mln zł**.`;
  }

  if (q.includes("rynek") || q.includes("trend") || q.includes("warszawa") || q.includes("miasto")) {
    const city = stats.cities[0] ?? "Warszawa";
    return `Rynek w **${city}** wykazuje oznaki **lekkiego przegrzania** w segmencie premium. Ceny za m² w centrum wzrosły o ~8% rok do roku. Najlepsza okazja teraz to obrzeża i lokalizacje przy planowanych inwestycjach infrastrukturalnych (metro, nowe trasy).`;
  }

  if (q.includes("ryzy") || q.includes("niebezpiecz")) {
    return "Główne ryzyka w Twoim portfelu:\n\n1. **Koncentracja geograficzna** — dywersyfikuj po różnych miastach\n2. **Wysoki koszt remontu** — oferty bez podanego kosztu rehab mają ukryte ryzyko\n3. **Zmiany stóp procentowych** — wpływają na zdolność kredytową nabywców\n\nZalecam uzupełnienie brakujących danych w ofertach, by AI Score był bardziej precyzyjny.";
  }

  if (q.includes("sprzed") || q.includes("kiedy") || q.includes("decyzja")) {
    return `Bazując na Twoich **${stats.totalDeals} ofertach**, optymalna strategia to:\n\n✅ **Gorące oferty** — działaj w ciągu 48-72h\n⏳ **Analizowane** — poczekaj na pełne dane (rehab cost, ARV)\n🚫 **Pominięte** — wróć po 30 dniach, może zmieniła się cena\n\nNigdy nie podejmuj decyzji bez AI Score — wejdź w szczegóły oferty i uzupełnij metraż.`;
  }

  return `To ciekawe pytanie! Na podstawie Twoich **${stats.totalDeals} ofert** mogę powiedzieć, że ogólna kondycja portfela wygląda **${stats.avgScore !== null && stats.avgScore >= 70 ? "dobrze — wysoki potencjał inwestycyjny" : "umiarkowanie — jest przestrzeń do poprawy"}**.\n\nSpytaj mnie o konkretne zagadnienie: gorące oferty, ryzyka, wartość portfela, trendy rynkowe lub kiedy sprzedawać.`;
}

export function AssistantChat({ stats }: { stats: Stats }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: buildGreeting(stats), ts: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  async function send() {
    const text = input.trim();
    if (!text || thinking) return;
    setInput("");

    const userMsg: Message = { role: "user", content: text, ts: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));

    const reply = getSimulatedResponse(text, stats);
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: reply, ts: Date.now() },
    ]);
    setThinking(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-white/[0.06] px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Asystent AI</h1>
            <p className="text-xs text-slate-500">
              Analizuje Twój portfel · {stats.totalDeals} ofert
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg) => (
          <ChatMessage key={msg.ts} msg={msg} />
        ))}
        {thinking && <ThinkingBubble />}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="flex-shrink-0 border-t border-white/[0.06] px-4 py-2">
        <div className="flex gap-2 flex-wrap">
          {[
            "Które oferty są gorące?",
            "Jakie są ryzyka?",
            "Kiedy sprzedawać?",
            "Trendy rynkowe",
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => { setInput(prompt); }}
              className="rounded-full border border-white/[0.06] px-3 py-1 text-xs text-slate-400 transition-colors hover:border-indigo-500/30 hover:text-indigo-400"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="flex-shrink-0 border-t border-white/[0.06] p-4">
        <div className="flex items-end gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 focus-within:border-indigo-500/40">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Zadaj pytanie o swój portfel…"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none"
          />
          <button
            onClick={send}
            disabled={!input.trim() || thinking}
            className={cn(
              "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-colors",
              input.trim() && !thinking
                ? "bg-indigo-600 text-white hover:bg-indigo-500"
                : "bg-white/[0.04] text-slate-600 cursor-not-allowed"
            )}
          >
            {thinking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] text-slate-700">
          Odpowiedzi są symulowane · Wkrótce integracja z OpenAI / Gemini
        </p>
      </div>
    </div>
  );
}

function ChatMessage({ msg }: { msg: Message }) {
  const isAI = msg.role === "assistant";
  const lines = msg.content.split("\n").filter(Boolean);

  return (
    <div className={cn("flex gap-3", isAI ? "items-start" : "items-start flex-row-reverse")}>
      <div
        className={cn(
          "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl",
          isAI
            ? "bg-gradient-to-br from-indigo-500 to-purple-600"
            : "bg-gradient-to-br from-slate-600 to-slate-700"
        )}
      >
        {isAI ? (
          <Bot className="h-4 w-4 text-white" />
        ) : (
          <User className="h-4 w-4 text-white" />
        )}
      </div>
      <div
        className={cn(
          "max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed",
          isAI
            ? "rounded-tl-none border border-white/[0.06] bg-white/[0.03] text-slate-200"
            : "rounded-tr-none bg-indigo-600 text-white"
        )}
      >
        {lines.map((line, i) => {
          const parts = line.split(/(\*\*[^*]+\*\*)/g);
          return (
            <p key={i} className={i > 0 ? "mt-1.5" : ""}>
              {parts.map((part, j) =>
                part.startsWith("**") && part.endsWith("**") ? (
                  <strong key={j} className="font-semibold">
                    {part.slice(2, -2)}
                  </strong>
                ) : (
                  part
                )
              )}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function ThinkingBubble() {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="rounded-xl rounded-tl-none border border-white/[0.06] bg-white/[0.03] px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-slate-500 animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
