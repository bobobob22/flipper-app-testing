import { Skeleton } from "@/components/ui/skeleton";

export default function NotificationsLoading() {
  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-2"><Skeleton className="h-8 w-40" /><Skeleton className="h-4 w-36" /></div>
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
      </div>
    </div>
  );
}
