"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Search, BookmarkCheck, BarChart3, Settings,
  BotMessageSquare, MapPin, Bell, ChevronDown, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";
import { APP_ROUTES } from "@/lib/constants";

const NAV_ITEMS = [
  { label: "Panel główny",          href: APP_ROUTES.dashboard,     icon: LayoutDashboard },
  { label: "Szukaj ofert",          href: APP_ROUTES.search,         icon: Search },
  { label: "Zapisane wyszukiwania", href: APP_ROUTES.savedSearches, icon: BookmarkCheck },
  { label: "Analityka",             href: APP_ROUTES.analytics,     icon: BarChart3 },
  { label: "Asystent AI",           href: APP_ROUTES.assistant,     icon: BotMessageSquare },
  { label: "Mapa rynku",            href: APP_ROUTES.map,           icon: MapPin },
] as const;

const BOTTOM_ITEMS = [
  { label: "Powiadomienia", href: APP_ROUTES.notifications, icon: Bell },
  { label: "Ustawienia",    href: APP_ROUTES.settings,      icon: Settings },
] as const;

interface SidebarProps {
  userEmail?: string;
}

export function Sidebar({ userEmail }: SidebarProps) {
  const pathname = usePathname();
  const router   = useRouter();
  const initials = userEmail ? userEmail.slice(0, 2).toUpperCase() : "??";

  async function handleLogout() {
    const supabase = createSupabaseBrowser();
    await supabase.auth.signOut();
    router.push(APP_ROUTES.login);
    router.refresh();
  }

  return (
    <aside className="flex h-screen w-60 flex-shrink-0 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between gap-2.5 border-b border-border px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <BotMessageSquare className="h-4 w-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold text-foreground">RE Skaut</span>
            <span className="ml-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary border border-primary/20">
              AI
            </span>
          </div>
        </div>
        <ThemeToggle />
      </div>

      {/* Selektor portfela */}
      <div className="px-3 pt-3">
        <button className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded-md bg-gradient-to-br from-orange-400 to-pink-500" />
            <span className="font-medium text-secondary-foreground">Mój portfel</span>
          </div>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Nawigacja główna */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          Główne
        </p>
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = href === APP_ROUTES.dashboard
            ? pathname === APP_ROUTES.dashboard
            : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </nav>

      {/* Dolna nawigacja */}
      <div className="border-t border-border px-3 py-3 space-y-0.5">
        {BOTTOM_ITEMS.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith(href)
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </div>

      {/* Profil + wylogowanie */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-3 py-2">
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-semibold text-white">
            {initials}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-xs text-foreground/80" title={userEmail}>{userEmail ?? "Użytkownik"}</p>
            <p className="text-[10px] text-muted-foreground">Plan Pro</p>
          </div>
          <button
            onClick={handleLogout}
            title="Wyloguj się"
            className="flex-shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
