import { Skeleton } from "@/components/ui/skeleton";

export default function MapLoading() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b border-border px-6 py-4 flex flex-col gap-1">
        <Skeleton className="h-6 w-32" /><Skeleton className="h-4 w-48" />
      </div>
      <div className="flex min-h-0 flex-1">
        <aside className="w-80 flex-shrink-0 border-r border-border flex flex-col gap-0">
          <div className="border-b border-border px-4 py-2.5"><Skeleton className="h-3 w-24" /></div>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 px-4 py-3 border-b border-border">
              <Skeleton className="h-8 w-8 rounded-lg flex-shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5"><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-3/4" /></div>
            </div>
          ))}
        </aside>
        <Skeleton className="flex-1" />
      </div>
    </div>
  );
}
