import Anthropic from "@anthropic-ai/sdk";

let cached: Anthropic | null = null;

export const ANTHROPIC_MODEL = "claude-sonnet-4-6";

export class AnthropicNotConfiguredError extends Error {
  constructor() {
    super("Anthropic AI integration is not configured");
    this.name = "AnthropicNotConfiguredError";
  }
}

export function getAnthropic(): Anthropic {
  if (cached) return cached;
  const baseURL = process.env["AI_INTEGRATIONS_ANTHROPIC_BASE_URL"];
  const apiKey = process.env["AI_INTEGRATIONS_ANTHROPIC_API_KEY"];
  if (!baseURL || !apiKey) throw new AnthropicNotConfiguredError();
  cached = new Anthropic({ baseURL, apiKey });
  return cached;
}
