import type { Config, Context } from "@netlify/functions";
import { database } from "../lib/db.ts";
import { handle, json, ownerHashFrom, requireMethod, slugFrom } from "../lib/http.ts";
import { loadReportView, requireOwner } from "../lib/reports.ts";

export default handle(async (req: Request, context: Context) => {
  requireMethod(req, "GET", "DELETE");
  const slug = slugFrom(req, context.params);
  const ownerHash = ownerHashFrom(req);

  if (req.method === "DELETE") {
    const row = await requireOwner(slug, ownerHash);
    await database().sql`DELETE FROM reports WHERE id = ${row.id}`;
    return json({ deleted: true });
  }

  const voterHeader = req.headers.get("x-voter-id");
  const voterId = voterHeader && /^[a-zA-Z0-9-]{8,64}$/.test(voterHeader) ? voterHeader : null;
  return json(await loadReportView(slug, ownerHash, voterId));
});

export const config: Config = { path: "/api/report/:slug", method: ["GET", "DELETE"] };
