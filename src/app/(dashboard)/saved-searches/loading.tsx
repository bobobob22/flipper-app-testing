import { Skeleton } from "@/components/ui/skeleton";

export default function SavedSearchesLoading() {
  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div className="flex flex-col gap-2"><Skeleton className="h-8 w-52" /><Skeleton className="h-4 w-64" /></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
    </div>
  );
}
