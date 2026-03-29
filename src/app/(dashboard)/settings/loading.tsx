import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <div className="flex flex-1 flex-col gap-8 overflow-y-auto p-6 lg:p-8">
      <div className="flex flex-col gap-2"><Skeleton className="h-8 w-32" /><Skeleton className="h-4 w-56" /></div>
      <div className="flex flex-col gap-6 max-w-xl">
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        <div className="flex justify-end"><Skeleton className="h-10 w-36" /></div>
      </div>
    </div>
  );
}
