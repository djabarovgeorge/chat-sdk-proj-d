import { describe, expect, it } from "vitest";
import "vitest";
import "@chat-adapter/tests/matchers";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV3 } from "ai/test";
import {
  createMockAdapter,
  createTestMessage,
} from "@chat-adapter/tests";
import { createBot } from "../src/bot.js";
import { mockModelUsage } from "./helpers.js";

describe("chat bot", () => {
  it("replies to a mention by streaming through Chat SDK", async () => {
    const slack = createMockAdapter("slack");
    const model = new MockLanguageModelV3({
      doStream: async () => ({
        stream: simulateReadableStream({
          chunks: [
            { type: "text-start", id: "text-1" },
            { type: "text-delta", id: "text-1", delta: "Hello from the agent!" },
            { type: "text-end", id: "text-1" },
            {
              type: "finish",
              finishReason: { unified: "stop", raw: undefined },
              usage: mockModelUsage,
            },
          ],
        }),
      }),
    });

    const { chat } = await createBot({
      adapters: { slack },
      model,
      userName: "assistant",
    });

    const threadId = "slack:C123:1234.5678";
    const message = createTestMessage("msg-1", "@assistant hi there", {
      isMention: true,
      threadId,
    });

    await chat.processMessage(slack, threadId, message);

    expect(slack).toHaveEdited(threadId, "msg-1", /Hello from the agent!/);
  });
});
