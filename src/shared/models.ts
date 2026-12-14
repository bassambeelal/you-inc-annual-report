// Every model used by the app lives here. Confirmed available on the Netlify
// AI Gateway via https://api.netlify.com/api/v1/ai-gateway/providers/detailed

export interface ModelProfile {
  /** Model ID as the AI Gateway expects it. */
  id: string;
  /**
   * Whether the model accepts a forced `tool_choice: {type: "tool"}`.
   * Claude Sonnet 5.5 (and Opus 5.5 / Fable 5.1+) reject forced tool use with a
   * 400, so for those we send `tool_choice: auto` + a strict tool schema + an
   * explicit instruction, and treat a missing tool call as a failure to retry.
   */
  forcedToolChoice: boolean;
  /** How to switch thinking off on this model (the value differs per model). */
  thinkingOff: { type: "disabled" } | { type: "between_tools" };
}

/** Fast model: picks each interview question (one short sentence). */
export const INTERVIEW_MODEL: ModelProfile = {
  id: "claude-haiku-5-5",
  forcedToolChoice: true,
  thinkingOff: { type: "disabled" },
};

/** Writer model: drafts the whole annual report in one tool call. */
export const REPORT_MODEL: ModelProfile = {
  id: "claude-sonnet-5-5",
  forcedToolChoice: false,
  thinkingOff: { type: "between_tools" },
};

/** Used for the single retry if the main report attempt fails or runs long. */
export const REPORT_FALLBACK_MODEL: ModelProfile = INTERVIEW_MODEL;
