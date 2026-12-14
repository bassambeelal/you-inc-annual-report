import type { ExchangeEntry, HistoryItem, InterviewResponse, ReportView, Vote } from "../shared/schema";
import { ownerToken, voterId } from "./identity";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}, timeoutMs = 20_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "x-owner-token": ownerToken(),
        "x-voter-id": voterId(),
        ...(init.headers ?? {}),
      },
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new ApiError(0, "That took too long. Please check your connection and try again.");
    }
    throw new ApiError(0, "We couldn't reach the server. Please check your connection and try again.");
  } finally {
    clearTimeout(timer);
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    const serverMessage = (body as { error?: unknown } | null)?.error;
    const message =
      typeof serverMessage === "string" && serverMessage
        ? serverMessage
        : res.status === 404
          ? "Not found."
          : "Something went wrong. Please try again.";
    throw new ApiError(res.status, message);
  }
  return body as T;
}

export const api = {
  interview: (history: HistoryItem[]) =>
    request<InterviewResponse>("/api/interview", { method: "POST", body: JSON.stringify({ history }) }),

  createReport: (history: HistoryItem[]) =>
    request<{ slug: string }>(
      "/api/report",
      { method: "POST", body: JSON.stringify({ history, ownerToken: ownerToken() }) },
      75_000,
    ),

  getReport: (slug: string) => request<ReportView>(`/api/report/${encodeURIComponent(slug)}`),

  vote: (slug: string, vote: Vote, remark: string) =>
    request<ReportView>(`/api/report/${encodeURIComponent(slug)}/vote`, {
      method: "POST",
      body: JSON.stringify({ voterId: voterId(), vote, remark: remark.trim() || null }),
    }),

  setListed: (slug: string, listed: boolean) =>
    request<{ listed: boolean; ticker: string; renamed?: boolean }>(`/api/report/${encodeURIComponent(slug)}/list`, {
      method: "POST",
      body: JSON.stringify({ listed }),
    }),

  deleteReport: (slug: string) =>
    request<{ deleted: boolean }>(`/api/report/${encodeURIComponent(slug)}`, { method: "DELETE" }),

  exchange: () => request<{ entries: ExchangeEntry[] }>("/api/exchange"),
};
