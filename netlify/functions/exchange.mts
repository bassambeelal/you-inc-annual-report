import type { Config } from "@netlify/functions";
import { database } from "../lib/db.ts";
import { handle, json, requireMethod } from "../lib/http.ts";
import { approvalPct, type ExchangeEntry } from "../../src/shared/schema.ts";

interface Row {
  slug: string;
  company_name: string;
  ticker: string;
  tagline: string | null;
  approve: number;
  against: number;
  total: number;
}

export default handle(async (req: Request) => {
  requireMethod(req, "GET");
  const rows = await database().sql<Row>`
    SELECT r.slug, r.company_name, r.ticker, r.report_json->>'tagline' AS tagline,
           COUNT(v.id) FILTER (WHERE v.vote = 'approve')::int AS approve,
           COUNT(v.id) FILTER (WHERE v.vote = 'against')::int AS against,
           COUNT(v.id)::int AS total
    FROM reports r
    LEFT JOIN votes v ON v.report_id = r.id
    WHERE r.listed
    GROUP BY r.id
    ORDER BY r.created_at DESC
    LIMIT 40`;

  const entries: ExchangeEntry[] = rows.map((r) => ({
    slug: r.slug,
    companyName: r.company_name,
    ticker: r.ticker,
    tagline: r.tagline ?? "",
    approvalPct: approvalPct(Number(r.approve), Number(r.against)),
    votes: Number(r.total),
  }));

  return json({ entries }, 200, { "cache-control": "public, max-age=0, s-maxage=30" });
});

export const config: Config = { path: "/api/exchange", method: ["GET"] };
