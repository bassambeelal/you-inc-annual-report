import { database } from "./db.ts";
import { HttpError, sha256 } from "./http.ts";

const WINDOW_SECONDS = 3600;

const LIMITS = {
  interview: { max: 60, message: "The board needs a breather: that's a lot of questions in one hour. Please try again a little later." },
  report: { max: 4, message: "The auditors have filed four reports from your connection this hour. Please come back in a little while." },
  vote: { max: 30, message: "That's a lot of shareholder votes in one hour. Please try again later." },
} as const;

export type Bucket = keyof typeof LIMITS;

/**
 * Fixed-window limiter stored in Netlify Database. Throws a friendly 429 when
 * the caller (keyed by a salted hash of their IP, never the IP itself) is over.
 */
export async function enforceRateLimit(ip: string | undefined, bucket: Bucket): Promise<void> {
  const salt = process.env.RATE_LIMIT_SALT ?? "you-inc-hindsight-and-partners";
  const ipHash = sha256(`${salt}:${ip ?? "unknown"}`);
  const windowStart = new Date(Math.floor(Date.now() / 1000 / WINDOW_SECONDS) * WINDOW_SECONDS * 1000);
  const db = database();

  const rows = await db.sql<{ count: number }>`
    INSERT INTO rate_limits (ip_hash, bucket, window_start, count)
    VALUES (${ipHash}, ${bucket}, ${windowStart.toISOString()}::timestamptz, 1)
    ON CONFLICT (ip_hash, bucket, window_start)
    DO UPDATE SET count = rate_limits.count + 1
    RETURNING count`;

  // Occasionally sweep old windows so the table stays small.
  if (Math.random() < 0.02) {
    await db.sql`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`.execute().catch(() => undefined);
  }

  const count = Number(rows[0]?.count ?? 0);
  if (count > LIMITS[bucket].max) throw new HttpError(429, LIMITS[bucket].message);
}
