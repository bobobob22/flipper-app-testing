import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-2"><Skeleton className="h-8 w-40" /><Skeleton className="h-4 w-28" /></div>
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
      <div className="flex gap-6 flex-1 min-h-0">
        <Skeleton className="h-full w-56 rounded-xl" />
        <div className="flex-1 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 content-start">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      </div>
    </div>
  );
}
