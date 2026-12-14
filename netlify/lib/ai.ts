import Anthropic from "@anthropic-ai/sdk";
import type { ModelProfile } from "../../src/shared/models.ts";

// No API key or base URL here on purpose: Netlify AI Gateway injects
// ANTHROPIC_API_KEY and ANTHROPIC_BASE_URL into every function runtime.
let client: Anthropic | null = null;
function anthropic(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

export class AiError extends Error {}

export interface ToolSpec {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

interface CallToolOptions {
  model: ModelProfile;
  system: string;
  user: string;
  tool: ToolSpec;
  maxTokens: number;
  timeoutMs: number;
}

/**
 * Asks the model to answer by calling exactly one tool and returns that tool's
 * input. Uses a forced tool_choice where the model supports it; otherwise
 * `auto` + strict schema + explicit instruction, and a missing call is an error.
 */
export async function callTool({ model, system, user, tool, maxTokens, timeoutMs }: CallToolOptions): Promise<unknown> {
  const started = Date.now();
  const params = {
    model: model.id,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
    tools: [{ ...tool, strict: true }],
    tool_choice: model.forcedToolChoice
      ? { type: "tool", name: tool.name }
      : { type: "auto", disable_parallel_tool_use: true },
    thinking: model.thinkingOff,
  };

  const message = await anthropic().messages.create(
    params as unknown as Anthropic.MessageCreateParamsNonStreaming,
    { timeout: timeoutMs, maxRetries: 0 },
  );

  console.log(
    `[ai] ${model.id} ${tool.name} ${Date.now() - started}ms stop=${message.stop_reason} ` +
      `in=${message.usage.input_tokens} out=${message.usage.output_tokens}`,
  );

  if (message.stop_reason === "refusal") throw new AiError("The model declined this request.");
  if (message.stop_reason === "max_tokens") throw new AiError("The model ran out of room mid-answer.");
  const block = message.content.find((b) => b.type === "tool_use" && b.name === tool.name);
  if (!block || block.type !== "tool_use") throw new AiError(`The model did not call ${tool.name}.`);
  return block.input;
}
