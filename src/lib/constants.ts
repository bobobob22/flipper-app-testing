/**
 * Centralny rejestr tras i nawigacji.
 * Jeden import zastępuje wszystkie hardkodowane stringi w projekcie.
 */

export const APP_ROUTES = {
  home:           "/",
  login:          "/login",
  dashboard:      "/dashboard",
  search:         "/search",
  savedSearches:  "/saved-searches",
  analytics:      "/analytics",
  assistant:      "/assistant",
  map:            "/map",
  notifications:  "/notifications",
  settings:       "/settings",
  deal:           (id: number | string) => `/deals/${id}`,
} as const;

export type AppRoute = typeof APP_ROUTES[keyof Omit<typeof APP_ROUTES, "deal">];

/** Trasy wymagające zalogowania (dla middleware). */
export const PROTECTED_ROUTES: AppRoute[] = [
  APP_ROUTES.dashboard,
  APP_ROUTES.search,
  APP_ROUTES.savedSearches,
  APP_ROUTES.analytics,
  APP_ROUTES.assistant,
  APP_ROUTES.map,
  APP_ROUTES.notifications,
  APP_ROUTES.settings,
];

/** Trasy autoryzacji (przekierowanie po zalogowaniu). */
export const AUTH_ROUTES = [APP_ROUTES.login] as const;

/** Elementy głównej nawigacji bocznej. */
export const NAV_ITEMS = [
  { label: "Panel główny",          href: APP_ROUTES.dashboard,     icon: "LayoutDashboard" },
  { label: "Szukaj ofert",          href: APP_ROUTES.search,        icon: "Search" },
  { label: "Zapisane wyszukiwania", href: APP_ROUTES.savedSearches, icon: "BookmarkCheck" },
  { label: "Analityka",             href: APP_ROUTES.analytics,     icon: "BarChart3" },
  { label: "Asystent AI",           href: APP_ROUTES.assistant,     icon: "BotMessageSquare" },
  { label: "Mapa rynku",            href: APP_ROUTES.map,           icon: "MapPin" },
] as const;

/** Elementy dolnej nawigacji bocznej. */
export const BOTTOM_NAV_ITEMS = [
  { label: "Powiadomienia", href: APP_ROUTES.notifications, icon: "Bell" },
  { label: "Ustawienia",    href: APP_ROUTES.settings,      icon: "Settings" },
] as const;

/** Typy nieruchomości (etykiety PL). */
export const PROPERTY_TYPE_LABELS = {
  single_family: "Dom jednorodzinny",
  multi_family:  "Dom wielorodzinny",
  condo:         "Apartament / Kawalerka",
  townhouse:     "Szeregowiec",
  land:          "Działka",
} as const;

/** Statusy ofert (etykiety PL). */
export const DEAL_STATUS_LABELS = {
  new:       "Nowa",
  analyzing: "Analizowana",
  hot:       "Gorąca oferta",
  passed:    "Odrzucona",
  closed:    "Zamknięta",
} as const;

/** Opcje statusów dla filtrów. */
export const STATUS_FILTER_OPTIONS = [
  { label: "Wszystkie", value: "all"       },
  { label: "Nowe",      value: "new"       },
  { label: "Gorące",    value: "hot"       },
  { label: "Analizowane", value: "analyzing" },
  { label: "Odrzucone", value: "passed"    },
  { label: "Zamknięte", value: "closed"    },
] as const;

/** Klucze localStorage (unikamy magic strings). */
export const STORAGE_KEYS = {
  theme:         "ai-scout-theme",
  sidebarOpen:   "ai-scout-sidebar-open",
} as const;

/** Średnia cena za m² (PLN) — używana przez silnik AI. */
export const AI_AVERAGE_PRICE_PER_SQM = 12_000;
