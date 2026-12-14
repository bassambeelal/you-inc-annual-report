import type { Config, Context } from "@netlify/edge-functions";

// Shared report links are a single-page app, so crawlers would only ever see
// the generic title. This rewrites <title> and the OG/Twitter tags on the way out.

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async (req: Request, context: Context) => {
  const response = await context.next();
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/html")) return response;

  const slug = new URL(req.url).pathname.split("/")[2] ?? "";
  if (!/^[a-z0-9]{4,32}$/.test(slug)) return response;

  try {
    const api = await fetch(new URL(`/api/report/${slug}`, req.url));
    if (!api.ok) return response;
    const data = await api.json();
    const r = data.report as { companyName: string; ticker: string; tagline: string };
    const pct = typeof data.approvalPct === "number" ? ` Shareholder approval: ${data.approvalPct}%.` : "";
    const title = escape(`${r.companyName} (${r.ticker}) — Annual Report 2026`);
    const desc = escape(`"${r.tagline}" Read the annual report and cast your shareholder vote.${pct}`);

    let html = await response.text();
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${title}"`)
      .replace(/(<meta (?:property|name)="(?:og:description|twitter:description|description)" content=")[^"]*"/g, `$1${desc}"`)
      .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${escape(req.url)}"`);

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    return new Response(html, { status: response.status, headers });
  } catch {
    return response;
  }
};

export const config: Config = { path: "/r/*" };
