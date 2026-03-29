# AI Real Estate Scout — Project Intelligence

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| Language | TypeScript 5 (strict mode) |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| ORM | Drizzle ORM |
| Database | PostgreSQL (via `postgres` driver) |
| Icons | Lucide React |
| Utilities | clsx + tailwind-merge → `cn()` |

## Architecture Rules

### Data Fetching
- **Server Components are the default.** Only add `"use client"` when you need browser APIs, event handlers, or hooks.
- Fetch data directly in async Server Components — no `getServerSideProps`, no `useEffect` for initial data.
- Use React 19 `use()` hook for client-side promise unwrapping when needed.
- All DB queries live in `src/lib/db/` — never write raw SQL outside of schema files.

### Components
- `src/components/ui/` — **pure, stateless, reusable primitives** (Badge, Card, StatCard, etc.).  
  These must have zero business logic and zero server-only imports.
- `src/components/` — **feature components** (DealCard, DealsGrid, Sidebar, etc.).  
  Can be Server or Client; label explicitly.
- Never colocate page-specific logic inside `ui/` components.

### Styling
- Use the `cn()` utility from `@/lib/utils` for all conditional class merging.
- Design system: dark-first, `bg-[#07070d]` base, `bg-white/[0.03–0.08]` for surface layers.
- Borders always use `border-white/[0.06]` default, `border-white/[0.12]` on hover.
- Color-code statuses with `/10` bg + `/20` border Tailwind opacity modifiers.
- Never use inline `style={}` unless animating a dynamic value (e.g. progress bars).

### Database
- Schema lives exclusively in `src/lib/db/schema.ts`.
- DB client singleton in `src/lib/db/index.ts` — prevents connection pool exhaustion in dev hot-reloads.
- Always export inferred types: `type Deal = typeof deals.$inferSelect`.
- Run migrations with `npm run db:generate && npm run db:migrate`.
- Never commit `.env.local` — keep secrets in environment variables only.

### Naming Conventions
- Files: `kebab-case.tsx`
- Components: `PascalCase`
- Hooks: `use-kebab-case.ts`, exported as `camelCase`
- DB tables: `snake_case` in Postgres, camelCase in TypeScript via Drizzle mapping
- Constants: `SCREAMING_SNAKE_CASE` for module-level config arrays

### TypeScript Rules
- `strict: true` — no `any`, no `@ts-ignore` without explanation comment.
- Prefer `type` over `interface` for data shapes; use `interface` for extendable contracts.
- Use `satisfies` for config objects to get inference with type checking.
- Zod for all external input validation (API routes, form submissions).

### Performance
- Prefer `React.cache()` for deduplicating Server Component fetches within a request.
- Use `next/image` for all property images.
- Colocate loading states using `loading.tsx` per route segment.
- Avoid `"use client"` at layout level — keep client boundaries as deep as possible.

## Project Structure

```
src/
├── app/                  # Next.js App Router pages & layouts
│   ├── layout.tsx        # Root layout (Sidebar + main)
│   ├── page.tsx          # Dashboard (async Server Component)
│   └── globals.css       # Tailwind base + custom scrollbar
├── components/
│   ├── ui/               # Primitive UI components (no business logic)
│   │   ├── badge.tsx
│   │   ├── card.tsx
│   │   └── stat-card.tsx
│   ├── sidebar.tsx       # Navigation sidebar ("use client")
│   ├── deal-card.tsx     # Individual deal display card
│   └── deals-grid.tsx    # Filterable deal grid ("use client")
├── hooks/
│   └── use-deals.ts      # Client-side deal filtering/sorting hook
└── lib/
    ├── utils.ts          # cn(), formatCurrency(), formatPercent()
    └── db/
        ├── index.ts      # Drizzle client singleton
        └── schema.ts     # Table definitions + exported types
```

## DB Commands

```bash
npm run db:generate   # Generate migration files from schema changes
npm run db:migrate    # Apply pending migrations
npm run db:push       # Push schema directly (dev only, no migration files)
npm run db:studio     # Open Drizzle Studio UI
```
