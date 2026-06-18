import { describe, expect, it } from "vitest";
import { MockLanguageModelV3 } from "ai/test";
import { createAssistantAgent } from "../src/agent.js";
import { mockModelUsage } from "./helpers.js";

describe("assistant agent", () => {
  it("generates a text reply", async () => {
    const model = new MockLanguageModelV3({
      doGenerate: async () => ({
        content: [{ type: "text", text: "It is currently noon UTC." }],
        finishReason: { unified: "stop", raw: undefined },
        usage: mockModelUsage,
        warnings: [],
      }),
    });

    const agent = createAssistantAgent(model);
    const result = await agent.generate({
      prompt: "What time is it?",
    });

    expect(result.text).toContain("noon");
  });

  it("exposes a getCurrentTime tool", () => {
    const agent = createAssistantAgent(
      new MockLanguageModelV3({
        doGenerate: async () => ({
          content: [{ type: "text", text: "ok" }],
          finishReason: { unified: "stop", raw: undefined },
          usage: mockModelUsage,
          warnings: [],
        }),
      }),
    );

    expect(agent.tools.getCurrentTime).toBeDefined();
    expect(agent.tools.getCurrentTime.description).toContain("time");
  });
});
