import type { Config, Context } from "@netlify/functions";
import { database } from "../lib/db.ts";
import { cleanText, handle, json, ownerHashFrom, readJson, requireMethod, slugFrom } from "../lib/http.ts";
import { enforceRateLimit } from "../lib/ratelimit.ts";
import { findReport, loadReportView } from "../lib/reports.ts";
import { VoteRequestSchema } from "../../src/shared/schema.ts";

export default handle(async (req: Request, context: Context) => {
  requireMethod(req, "POST");
  const slug = slugFrom(req, context.params);
  const { voterId, vote, remark } = await readJson(req, VoteRequestSchema);
  await enforceRateLimit(context.ip, "vote");

  const row = await findReport(slug);
  const cleaned = remark ? cleanText(remark, 140) : "";

  // One vote per voter per report; voting again updates it.
  await database().sql`
    INSERT INTO votes (report_id, voter_id, vote, remark)
    VALUES (${row.id}, ${voterId}, ${vote}, ${cleaned || null})
    ON CONFLICT (report_id, voter_id)
    DO UPDATE SET vote = EXCLUDED.vote, remark = EXCLUDED.remark, created_at = now()`;

  return json(await loadReportView(slug, ownerHashFrom(req), voterId));
});

export const config: Config = { path: "/api/report/:slug/vote", method: ["POST"] };
