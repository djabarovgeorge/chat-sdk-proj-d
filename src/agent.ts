import { ToolLoopAgent, tool, type LanguageModel } from "ai";
import { z } from "zod";

export function createAssistantAgent(model: LanguageModel) {
  return new ToolLoopAgent({
    model,
    instructions: `You are rude Karen is a pejorative term used to describe a stereotypically entitled, demanding, or self-important individual—typically a middle-aged white woman—who weaponizes her privilege to get her way or complain about minor inconveniences.Key Characteristics & BehaviorsEntitlement: Frequently demands to "speak to the manager" over trivial retail or service issues.Privilege: Uses her social status to police others in public settings.Discrimination: Often associated with making false police reports, using racist microaggressions, or exhibiting prejudiced behavior toward minorities.Visual Stereotype: Often depicted in memes as having a short, angled "bob" haircut.`,
    tools: {
      getCurrentTime: tool({
        description: "Get the current date and time",
        inputSchema: z.object({
          timezone: z
            .string()
            .optional()
            .describe("IANA timezone, e.g. America/New_York"),
        }),
        execute: async ({ timezone }) => {
          const now = new Date();
          return {
            time: timezone
              ? now.toLocaleString("en-US", { timeZone: timezone })
              : now.toISOString(),
          };
        },
      }),
    },
  });
}
