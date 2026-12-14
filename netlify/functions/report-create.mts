import type { Config, Context } from "@netlify/functions";
import { database } from "../lib/db.ts";
import { HttpError, handle, json, randomSlug, readJson, requireMethod, sha256 } from "../lib/http.ts";
import { enforceRateLimit } from "../lib/ratelimit.ts";
import { writeReport } from "../lib/report-writer.ts";
import { ReportRequestSchema } from "../../src/shared/schema.ts";

export default handle(async (req: Request, context: Context) => {
  requireMethod(req, "POST");
  const { history, ownerToken } = await readJson(req, ReportRequestSchema);
  await enforceRateLimit(context.ip, "report");

  let report;
  try {
    report = await writeReport(history);
  } catch (err) {
    console.error("[report] generation failed:", err);
    throw new HttpError(
      502,
      "The auditors couldn't finish your report this time. Your answers are safe in this tab, so please try again.",
    );
  }

  const db = database();
  const ownerHash = sha256(ownerToken.toLowerCase());
  const reportJson = JSON.stringify(report);
  const transcriptJson = JSON.stringify(history);

  for (let i = 0; i < 4; i++) {
    const slug = randomSlug(8);
    const rows = await db.sql<{ slug: string }>`
      INSERT INTO reports (slug, owner_token_hash, company_name, ticker, report_json, transcript_json)
      VALUES (${slug}, ${ownerHash}, ${report.companyName}, ${report.ticker}, ${reportJson}::jsonb, ${transcriptJson}::jsonb)
      ON CONFLICT (slug) DO NOTHING
      RETURNING slug`;
    if (rows[0]) return json({ slug: rows[0].slug }, 201);
  }
  throw new HttpError(500, "We couldn't file your report. Please try again.");
});

export const config: Config = { path: "/api/report", method: ["POST"] };
