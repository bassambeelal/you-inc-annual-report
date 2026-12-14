// No accounts: each browser gets a random owner token (only its SHA-256 hash is
// stored server-side) and a separate random voter id for shareholder votes.

function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

function stored(key: string, make: () => string): string {
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const value = make();
    localStorage.setItem(key, value);
    return value;
  } catch {
    // Private mode or storage blocked: keep a per-session value in memory.
    const w = window as unknown as Record<string, string>;
    w[`__${key}`] ??= make();
    return w[`__${key}`];
  }
}

export const ownerToken = () => stored("youinc.ownerToken", () => randomHex(32));
export const voterId = () => stored("youinc.voterId", () => `v-${randomHex(12)}`);

const MINE_KEY = "youinc.myReports";

export interface MyReport {
  slug: string;
  companyName: string;
  ticker: string;
}

export function myReports(): MyReport[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((r) => r && typeof r.slug === "string") : [];
  } catch {
    return [];
  }
}

export function rememberReport(r: MyReport): void {
  try {
    const rest = myReports().filter((m) => m.slug !== r.slug);
    localStorage.setItem(MINE_KEY, JSON.stringify([r, ...rest].slice(0, 20)));
  } catch {
    /* ignore */
  }
}

export function forgetReport(slug: string): void {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify(myReports().filter((m) => m.slug !== slug)));
  } catch {
    /* ignore */
  }
}
