import { CheckCheck, Circle } from "lucide-react";
import { markOneRead } from "@/actions/notifications";
import { cn } from "@/lib/utils";
import type { Notification } from "@/lib/db/schema";

function formatTimestamp(date: Date | string) {
  return new Date(date).toLocaleString("pl-PL", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
  });
}

export function NotificationRow({ n }: { n: Notification }) {
  return (
    <div className={cn(
      "group flex items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors",
      n.isRead
        ? "border-border bg-transparent hover:bg-muted/50"
        : "border-primary/15 bg-primary/[0.04] hover:bg-primary/[0.06]"
    )}>
      <div className={cn("mt-0.5 flex-shrink-0", n.isRead ? "text-muted-foreground/30" : "text-primary")}>
        <Circle className={cn("h-3.5 w-3.5", !n.isRead && "fill-primary")} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={cn("text-sm leading-relaxed", n.isRead ? "text-muted-foreground" : "text-foreground")}>
          {n.message}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground/60">{formatTimestamp(n.createdAt)}</p>
      </div>

      {!n.isRead && (
        <form action={async () => { "use server"; await markOneRead(n.id); }}>
          <button
            type="submit"
            title="Oznacz jako przeczytane"
            className="flex-shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:bg-muted hover:text-primary"
          >
            <CheckCheck className="h-3.5 w-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}
