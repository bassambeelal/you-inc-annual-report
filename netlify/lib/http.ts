import { createHash, randomBytes } from "node:crypto";
import type { ZodType } from "zod";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

export function errorResponse(err: unknown): Response {
  if (err instanceof HttpError) return json({ error: err.message }, err.status);
  console.error("Unhandled error:", err);
  return json({ error: "Something went wrong on our side. Please try again in a moment." }, 500);
}

/** Wraps a handler so every thrown error becomes a friendly JSON response. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      return errorResponse(err);
    }
  };
}

export async function readJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, "The request body must be valid JSON.");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first?.path.length ? ` (${first.path.join(".")})` : "";
    throw new HttpError(400, `Invalid request${where}: ${first?.message ?? "bad input"}`);
  }
  return parsed.data;
}

export function requireMethod(req: Request, ...methods: string[]): void {
  if (!methods.includes(req.method)) throw new HttpError(405, `Method ${req.method} not allowed.`);
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

const SLUG_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
export function randomSlug(length = 8): string {
  const bytes = randomBytes(length);
  let out = "";
  for (const b of bytes) out += SLUG_ALPHABET[b % SLUG_ALPHABET.length];
  return out;
}

/** The :slug path segment of /api/report/:slug[/...], from context.params or the URL itself. */
export function slugFrom(req: Request, params: Record<string, string> | undefined): string {
  const fromParams = params?.slug;
  if (fromParams) return fromParams;
  const match = new URL(req.url).pathname.match(/^\/api\/report\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

export function ownerHashFrom(req: Request): string | null {
  const token = req.headers.get("x-owner-token");
  if (!token || !/^[a-f0-9]{32,128}$/i.test(token)) return null;
  return sha256(token.toLowerCase());
}

/** Trim, strip HTML tags and control characters, collapse whitespace, cap length. */
export function cleanText(input: string, max: number): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}
