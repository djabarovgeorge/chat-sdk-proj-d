import { createAnthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";

export function createDefaultModel(): LanguageModel {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("Set ANTHROPIC_API_KEY in .env");
  }

  return createAnthropic({ apiKey })("claude-sonnet-4-6");
}
