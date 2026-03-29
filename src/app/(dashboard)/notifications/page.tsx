import { Bell, BellOff, CheckCheck } from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { queryNotifications } from "@/services/notifications.service";
import { markAllRead } from "@/actions/notifications";
import { NotificationRow } from "./notification-row";

export default async function NotificationsPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const items       = await queryNotifications(user!.id);
  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Powiadomienia</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unreadCount > 0 ? (
              <><span className="font-medium text-primary">{unreadCount}</span> nieprzeczytanych</>
            ) : (
              "Wszystkie przeczytane"
            )}
          </p>
        </div>

        {unreadCount > 0 && (
          <form action={async () => { "use server"; await markAllRead(null); }}>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Oznacz wszystkie
            </button>
          </form>
        )}
      </div>

      {items.length === 0 ? (
        <NotificationsEmpty />
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((n) => <NotificationRow key={n.id} n={n} />)}
        </div>
      )}
    </div>
  );
}

function NotificationsEmpty() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted">
        <BellOff className="h-6 w-6 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">Brak powiadomień</p>
        <p className="mt-1 text-xs text-muted-foreground">
          System wyśle Ci alert, gdy AI wykryje nową okazję
        </p>
      </div>
      <div className="flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs text-primary">
        <Bell className="h-3.5 w-3.5" />
        Powiadomienia włączone w ustawieniach
      </div>
    </div>
  );
}
