import { createSlackAdapter } from "@chat-adapter/slack";
import { createBot } from "./bot.js";
import { createDefaultModel } from "./model.js";

export async function createSlackBot() {
  if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_SIGNING_SECRET) {
    throw new Error(
      "Set SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET in .env. Create a Slack app at https://api.slack.com/apps",
    );
  }

  return createBot({
    userName: process.env.SLACK_BOT_USER_NAME ?? "assistant",
    adapters: {
      slack: createSlackAdapter(),
    },
    model: createDefaultModel(),
  });
}
