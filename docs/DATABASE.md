# Dokumentacja Bazy Danych - RE Skaut AI

Ten projekt używa **PostgreSQL** (Supabase) oraz **Drizzle ORM** do zarządzania danymi.

## Konfiguracja Środowiska
- Lokalnie: używamy `db:push` do szybkich zmian.
- Stage/Prod: wymagane `db:generate` oraz `db:migrate`.
- Połączenie: `DATABASE_URL` przez Transaction Pooler (port 6543).

## Schemat Tabel (src/lib/db/schema.ts)

### 1. Tabela: `users` (rozszerzenie auth.users)
Główna tabela użytkowników, powiązana z systemem autoryzacji Supabase.
- `id`: uuid (primary key, pochodzi z Supabase Auth).
- `email`: text (unikalny).
- `full_name`: text.
- `created_at`: timestamp.

### 2. Tabela: `deals` (nieruchomości)
Przechowuje wszystkie oferty skanowane i dodawane przez użytkowników.
- `id`: serial (primary key).
- `user_id`: uuid (foreign key -> users.id) - **Relacja: Jeden użytkownik ma wiele ofert**.
- `title`: text (np. "Kawalerka w centrum").
- `city`: text (np. "Warszawa", "Kraków").
- `price`: integer (cena całkowita).
- `area`: decimal (metraż w m2).
- `price_per_m2`: generated (obliczane: price / area).
- `status`: enum ('aktywne', 'zarchiwizowane', 'sprzedane').
- `ai_score`: integer (0-100, ocena atrakcyjności przez model).
- `ai_justification`: text (krótkie uzasadnienie oceny AI).
- `created_at`: timestamp.

## Relacje i Zasady (Business Logic)
1. **RLS (Row Level Security):** Użytkownik może widzieć i edytować tylko swoje oferty (`deals.user_id === current_user_id`).
2. **AI Analysis:** Każdy nowy rekord w tabeli `deals` powinien przejść przez Server Action `analyzeDeal`, która aktualizuje pola `ai_score` i `ai_justification`.
3. **Walidacja:** Ceny nie mogą być ujemne, metraż musi być > 0.

## Typowe Operacje
- Dodawanie oferty: `db.insert(deals).values({...})`
- Pobieranie dashboardu: `db.select().from(deals).where(eq(deals.userId, currentUserId))`