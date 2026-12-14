import { z } from "zod";

// ---------------------------------------------------------------------------
// Interview
// ---------------------------------------------------------------------------

export const AGENDA_LENGTH = 7;
export const FIRST_QUESTION = "For the record: your name, and what you spent 2026 doing?";
export const MAX_ANSWER_CHARS = 1200;

/** Topics the board must cover after the opening question (items 2–7). */
export const TOPICS = ["wins", "setback", "people", "number", "lesson", "outlook"] as const;
export type Topic = (typeof TOPICS)[number] | "intro";

export const TOPIC_LABELS: Record<Topic, string> = {
  intro: "Opening of the books",
  wins: "Biggest wins",
  setback: "Setbacks",
  people: "People who mattered",
  number: "A number to be proud of",
  lesson: "Lessons for January-you",
  outlook: "Guidance for 2027",
};

/** Static fallbacks if the AI is unavailable. */
export const STATIC_QUESTIONS: Record<(typeof TOPICS)[number], string> = {
  wins: "What were the biggest wins of your year, the ones you'd put on the front page?",
  setback: "What didn't go to plan this year, and how did you handle it?",
  people: "Who were the people who mattered most to you in 2026?",
  number: "Give the board a number you're proud of: anything you can count.",
  lesson: "What did 2026 teach you, and what would you tell January-you?",
  outlook: "Last item: what should 2027 bring?",
};

export const HistoryItemSchema = z.object({
  q: z.string().trim().min(1).max(400),
  a: z.string().trim().min(1).max(MAX_ANSWER_CHARS),
  topic: z.enum(["intro", ...TOPICS]).optional(),
});
export type HistoryItem = z.infer<typeof HistoryItemSchema>;

export const InterviewRequestSchema = z.object({
  history: z.array(HistoryItemSchema).max(AGENDA_LENGTH),
});

export interface InterviewResponse {
  question: string;
  agendaItem: number;
  topic: Topic | null;
  done: boolean;
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

const Note = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(500),
});

export const ReportSchema = z.object({
  companyName: z.string().trim().min(2).max(80),
  ticker: z.string().regex(/^[A-Z]{3,4}$/),
  fiscalYear: z.literal(2026),
  tagline: z.string().trim().min(2).max(140),
  ceoLetter: z.string().trim().min(200).max(2000),
  highlights: z.array(z.string().trim().min(2).max(240)).length(3),
  keyMetrics: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(40),
        note: z.string().trim().max(200),
      }),
    )
    .min(4)
    .max(6),
  segments: z
    .array(z.object({ name: z.string().trim().min(1).max(30), score: z.number().int().min(1).max(10) }))
    .length(5),
  writeOffs: z.array(Note).min(2).max(3),
  rnd: z.array(Note).min(2).max(3),
  riskFactors: z.array(z.string().trim().min(2).max(300)).length(3),
  outlook2027: z.string().trim().min(20).max(900),
  auditorsOpinion: z.string().trim().min(20).max(600),
});
export type Report = z.infer<typeof ReportSchema>;

export const ReportRequestSchema = z.object({
  history: z.array(HistoryItemSchema).min(3).max(AGENDA_LENGTH),
  ownerToken: z.string().regex(/^[a-f0-9]{32,128}$/i, "Invalid owner token"),
});

export interface Remark {
  vote: Vote;
  remark: string;
  createdAt: string;
}

export interface ReportView {
  slug: string;
  report: Report;
  listed: boolean;
  createdAt: string;
  isOwner: boolean;
  myVote: Vote | null;
  votes: { approve: number; against: number; abstain: number; total: number };
  approvalPct: number | null;
  remarks: Remark[];
}

// ---------------------------------------------------------------------------
// Votes & Exchange
// ---------------------------------------------------------------------------

export const VOTES = ["approve", "against", "abstain"] as const;
export type Vote = (typeof VOTES)[number];

export const VoteRequestSchema = z.object({
  voterId: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/, "Invalid voter id"),
  vote: z.enum(VOTES),
  remark: z.string().max(400).optional().nullable(),
});

export interface ExchangeEntry {
  slug: string;
  companyName: string;
  ticker: string;
  tagline: string;
  approvalPct: number | null;
  votes: number;
}

/** Approval = approve / (approve + against); abstentions don't count. */
export function approvalPct(approve: number, against: number): number | null {
  const cast = approve + against;
  return cast === 0 ? null : Math.round((approve / cast) * 100);
}
