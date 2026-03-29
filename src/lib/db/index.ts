/**
 * Barrel export — zachowuje kompatybilność wsteczną.
 * Stary import: import { db } from "@/lib/db"  ← nadal działa.
 * Nowy import:  import { db } from "@/lib/db/client"  ← eksplicytny.
 */
export { db, type DB } from "./client";
export * from "./schema/index";
