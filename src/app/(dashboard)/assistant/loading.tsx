import { Skeleton } from "@/components/ui/skeleton";

export default function AssistantLoading() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden p-6 lg:p-8 gap-6">
      <div className="flex flex-col gap-2"><Skeleton className="h-8 w-36" /><Skeleton className="h-4 w-52" /></div>
      <div className="flex-1 flex flex-col gap-3">
        {[60, 80, 55, 72].map((w, i) => (
          <div key={i} className={`flex gap-3 ${i % 2 ? "flex-row-reverse" : ""}`}>
            <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
            <div className="h-12 rounded-xl animate-pulse bg-muted" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
      <Skeleton className="h-12 rounded-xl" />
    </div>
  );
}
