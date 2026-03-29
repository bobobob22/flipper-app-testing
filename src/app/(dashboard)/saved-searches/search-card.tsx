import { BookmarkCheck, Calendar, Search, Trash2 } from "lucide-react";
import { deleteSavedSearch } from "@/actions/saved-searches";
import { APP_ROUTES, DEAL_STATUS_LABELS } from "@/lib/constants";
import type { SavedSearch } from "@/lib/db/schema";

function buildSearchHref(params: Record<string, string>) {
  const filtered = Object.fromEntries(Object.entries(params).filter(([, v]) => Boolean(v)));
  const qs = new URLSearchParams(filtered).toString();
  return qs ? `${APP_ROUTES.search}?${qs}` : APP_ROUTES.search;
}

function formatQueryParam(key: string, value: string): string {
  if (key === "status")   return DEAL_STATUS_LABELS[value as keyof typeof DEAL_STATUS_LABELS] ?? value;
  if (key === "q")        return `"${value}"`;
  if (key === "minPrice") return `od ${Number(value).toLocaleString("pl-PL")} zł`;
  if (key === "maxPrice") return `do ${Number(value).toLocaleString("pl-PL")} zł`;
  if (key === "minSqft")  return `≥${value} m²`;
  if (key === "maxSqft")  return `≤${value} m²`;
  return value;
}

export function SearchCard({ search }: { search: SavedSearch }) {
  const params = (search.queryParams ?? {}) as Record<string, string>;
  const tags   = Object.entries(params)
    .filter(([, v]) => v)
    .map(([k, v]) => formatQueryParam(k, v));

  const createdAt = new Date(search.createdAt).toLocaleDateString("pl-PL", {
    day: "2-digit", month: "short", year: "numeric",
  });

  return (
    <div className="group flex items-start gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/20 hover:bg-primary/[0.02]">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <BookmarkCheck className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{search.name}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {tags.length > 0 ? (
            tags.map((tag, i) => (
              <span
                key={i}
                className="rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground/40">Brak filtrów</span>
          )}
        </div>
        <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground/50">
          <Calendar className="h-3 w-3" />
          {createdAt}
        </div>
      </div>

      <div className="flex flex-shrink-0 items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
        <a
          href={buildSearchHref(params)}
          title="Zastosuj filtry"
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
        >
          <Search className="h-3.5 w-3.5" />
        </a>
        <form action={async () => { "use server"; await deleteSavedSearch(search.id); }}>
          <button
            type="submit"
            title="Usuń wyszukiwanie"
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
