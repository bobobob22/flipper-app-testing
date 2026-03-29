import { BookmarkCheck, Search } from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { querySavedSearches } from "@/services/saved-searches.service";
import { APP_ROUTES } from "@/lib/constants";
import { SearchCard } from "./search-card";

export default async function SavedSearchesPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const searches = await querySavedSearches(user!.id);

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Zapisane wyszukiwania</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {searches.length > 0
            ? `${searches.length} zapisanych zestawów filtrów`
            : "Zapisuj filtry z panelu wyszukiwania, by szybko do nich wracać"}
        </p>
      </div>

      {searches.length === 0 ? (
        <SavedSearchesEmpty />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {searches.map((s) => <SearchCard key={s.id} search={s} />)}
        </div>
      )}
    </div>
  );
}

function SavedSearchesEmpty() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted">
        <BookmarkCheck className="h-6 w-6 text-muted-foreground/30" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">Brak zapisanych wyszukiwań</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Zastosuj filtry na panelu wyszukiwania i kliknij &quot;Zapisz wyszukiwanie&quot;
        </p>
      </div>
      <a
        href={APP_ROUTES.search}
        className="mt-2 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Search className="h-4 w-4" />
        Przejdź do wyszukiwania
      </a>
    </div>
  );
}
