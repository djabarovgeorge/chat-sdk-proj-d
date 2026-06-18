import "dotenv/config";
import { createAssistantAgent } from "./agent.js";
import { createDefaultModel } from "./model.js";

async function main() {
  const agent = createAssistantAgent(createDefaultModel());
  const result = await agent.generate({
    prompt: "What time is it? Use your tool if helpful, then answer in one sentence.",
  });

  console.log("Agent reply:", result.text);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
