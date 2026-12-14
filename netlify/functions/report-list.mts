import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { database, parseJson } from "../lib/db.ts";
import { HttpError, handle, json, ownerHashFrom, requireMethod, slugFrom } from "../lib/http.ts";
import { requireOwner } from "../lib/reports.ts";
import type { Report } from "../../src/shared/schema.ts";

const BodySchema = z.object({ listed: z.boolean().default(true) });

/** Postgres unique_violation, possibly wrapped by the query library. */
function isUniqueViolation(err: unknown): boolean {
  for (let e = err as { code?: string; cause?: unknown } | undefined, i = 0; e && i < 5; e = e.cause as typeof e, i++) {
    if (e.code === "23505") return true;
  }
  return false;
}

/** Candidate tickers if the preferred one is already taken on the Exchange. */
function* tickerCandidates(base: string): Generator<string> {
  yield base;
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const stem3 = base.slice(0, 3);
  for (const l of letters) if (stem3 + l !== base) yield stem3 + l;
  for (let i = 0; i < 40; i++) {
    yield stem3.slice(0, 2) + letters[Math.floor(Math.random() * 26)] + letters[Math.floor(Math.random() * 26)];
  }
}

export default handle(async (req: Request, context: Context) => {
  requireMethod(req, "POST");
  const slug = slugFrom(req, context.params);
  const row = await requireOwner(slug, ownerHashFrom(req));

  let listed = true;
  try {
    const text = await req.text();
    if (text) listed = BodySchema.parse(JSON.parse(text)).listed;
  } catch {
    throw new HttpError(400, "Invalid request body.");
  }

  const db = database();
  if (!listed) {
    await db.sql`UPDATE reports SET listed = false WHERE id = ${row.id}`;
    return json({ listed: false, ticker: row.ticker });
  }
  if (row.listed) return json({ listed: true, ticker: row.ticker });

  // Tickers must be unique among listed reports: take the first free one.
  const taken = new Set(
    (await db.sql<{ ticker: string }>`SELECT ticker FROM reports WHERE listed AND id <> ${row.id}`).map((r) => r.ticker),
  );
  for (const ticker of tickerCandidates(row.ticker)) {
    if (taken.has(ticker)) continue;
    try {
      const report = parseJson<Report>(row.report_json);
      const updated = JSON.stringify({ ...report, ticker });
      const rows = await db.sql<{ ticker: string }>`
        UPDATE reports SET listed = true, ticker = ${ticker}, report_json = ${updated}::jsonb
        WHERE id = ${row.id}
        RETURNING ticker`;
      return json({ listed: true, ticker: rows[0]?.ticker ?? ticker, renamed: ticker !== row.ticker });
    } catch (err) {
      // Lost a race for the same ticker: try the next candidate.
      if (isUniqueViolation(err)) continue;
      throw err;
    }
  }
  throw new HttpError(409, "Every ticker close to yours is taken on the Exchange right now. Please try again.");
});

export const config: Config = { path: "/api/report/:slug/list", method: ["POST"] };
