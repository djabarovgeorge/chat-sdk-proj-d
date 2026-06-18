import { Chat, type Adapter } from "chat";
import { toAiMessages } from "chat/ai";
import { createMemoryState } from "@chat-adapter/state-memory";
import { type LanguageModel } from "ai";
import type { StateAdapter } from "chat";
import { createAssistantAgent } from "./agent.js";

export async function createBot(options: {
  adapters: Record<string, Adapter>;
  model: LanguageModel;
  userName?: string;
  state?: StateAdapter;
}) {
  const chat = new Chat({
    userName: options.userName ?? "assistant",
    adapters: options.adapters,
    state: options.state ?? createMemoryState(),
    logger: "error",
  });

  const agent = createAssistantAgent(options.model);

  chat.onNewMention(async (thread, message) => {
    await thread.subscribe();
    const history = await toAiMessages([message]);
    const result = await agent.stream({ prompt: history });
    await thread.post(result.fullStream);
  });

  chat.onSubscribedMessage(async (thread, message) => {
    const allMessages = [];
    for await (const msg of thread.allMessages) {
      allMessages.push(msg);
    }
    const history = await toAiMessages(allMessages.length > 0 ? allMessages : [message]);
    const result = await agent.stream({ prompt: history });
    await thread.post(result.fullStream);
  });

  await chat.initialize();

  return { chat, agent };
}
