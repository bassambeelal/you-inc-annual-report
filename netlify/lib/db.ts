import { getDatabase } from "@netlify/database";

let db: ReturnType<typeof getDatabase> | null = null;

/** Lazily created so a cold start without a database fails per-request, not at import. */
export function database() {
  if (!db) db = getDatabase();
  return db;
}

/** JSONB may come back parsed or as a string depending on the driver. */
export function parseJson<T>(value: unknown): T {
  return (typeof value === "string" ? JSON.parse(value) : value) as T;
}
