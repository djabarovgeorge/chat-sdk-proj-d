import { createSlackAdapter } from "@chat-adapter/slack";
import { createNovuAdapter, type NovuAdapter } from "@novu/chat-sdk-adapter";
import type { Adapter } from "chat";
import { createBot } from "./bot.js";
import { createDefaultModel } from "./model.js";

export async function createSlackBot() {
  const adapters: Record<string, Adapter> = {};
  let novu: NovuAdapter | undefined;

  if (process.env.NOVU_SECRET_KEY && process.env.NOVU_AGENT_IDENTIFIER) {
    novu = createNovuAdapter();
    adapters.novu = novu;
  }

  if (process.env.SLACK_BOT_TOKEN && process.env.SLACK_SIGNING_SECRET) {
    adapters.slack = createSlackAdapter();
  }

  if (Object.keys(adapters).length === 0) {
    throw new Error(
      "Set NOVU_SECRET_KEY and NOVU_AGENT_IDENTIFIER, or SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET in .env",
    );
  }

  const result = await createBot({
    userName:
      process.env.SLACK_BOT_USER_NAME ??
      process.env.NOVU_AGENT_IDENTIFIER ??
      "assistant",
    adapters,
    model: createDefaultModel(),
  });

  return { ...result, novu };
}
