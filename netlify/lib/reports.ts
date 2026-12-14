import { database, parseJson } from "./db.ts";
import { HttpError } from "./http.ts";
import { approvalPct, type Remark, type Report, type ReportView, type Vote } from "../../src/shared/schema.ts";

interface ReportRow {
  id: string | number;
  slug: string;
  owner_token_hash: string;
  ticker: string;
  report_json: unknown;
  listed: boolean;
  created_at: string | Date;
}

const iso = (d: string | Date) => (d instanceof Date ? d.toISOString() : new Date(d).toISOString());

export async function findReport(slug: string): Promise<ReportRow> {
  if (!/^[a-z0-9]{4,32}$/.test(slug)) throw new HttpError(404, "We couldn't find that report.");
  const rows = await database().sql<ReportRow>`
    SELECT id, slug, owner_token_hash, ticker, report_json, listed, created_at
    FROM reports WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) throw new HttpError(404, "We couldn't find that report. It may have been deleted by its owner.");
  return rows[0];
}

export async function loadReportView(slug: string, ownerHash: string | null, voterId: string | null): Promise<ReportView> {
  const db = database();
  const row = await findReport(slug);

  const [counts, remarks, mine] = await Promise.all([
    db.sql<{ vote: Vote; n: number }>`
      SELECT vote, COUNT(*)::int AS n FROM votes WHERE report_id = ${row.id} GROUP BY vote`,
    db.sql<{ vote: Vote; remark: string; created_at: string | Date }>`
      SELECT vote, remark, created_at FROM votes
      WHERE report_id = ${row.id} AND remark IS NOT NULL AND remark <> ''
      ORDER BY created_at DESC LIMIT 30`,
    voterId
      ? db.sql<{ vote: Vote }>`SELECT vote FROM votes WHERE report_id = ${row.id} AND voter_id = ${voterId} LIMIT 1`
      : Promise.resolve([] as { vote: Vote }[]),
  ]);

  const tally = { approve: 0, against: 0, abstain: 0, total: 0 };
  for (const c of counts) {
    tally[c.vote] = Number(c.n);
    tally.total += Number(c.n);
  }

  return {
    slug: row.slug,
    report: parseJson<Report>(row.report_json),
    listed: row.listed,
    createdAt: iso(row.created_at),
    isOwner: ownerHash !== null && ownerHash === row.owner_token_hash,
    myVote: mine[0]?.vote ?? null,
    votes: tally,
    approvalPct: approvalPct(tally.approve, tally.against),
    remarks: remarks.map<Remark>((r) => ({ vote: r.vote, remark: r.remark, createdAt: iso(r.created_at) })),
  };
}

export async function requireOwner(slug: string, ownerHash: string | null): Promise<ReportRow> {
  const row = await findReport(slug);
  if (!ownerHash || ownerHash !== row.owner_token_hash) {
    throw new HttpError(403, "Only the owner of this report can do that, from the browser that created it.");
  }
  return row;
}
