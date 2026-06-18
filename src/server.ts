import "dotenv/config";
import { createServer, type IncomingMessage } from "node:http";
import { createSlackBot } from "./slack-app.js";

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

const port = Number(process.env.PORT ?? 3000);
const { chat } = await createSlackBot();

const server = createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/api/webhooks/slack") {
    res.writeHead(404).end("Not found");
    return;
  }

  const body = await readBody(req);
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: "POST",
    headers: req.headers as HeadersInit,
    body: new Uint8Array(body),
  });

  const backgroundTasks: Promise<unknown>[] = [];
  const response = await chat.webhooks.slack(request, {
    waitUntil: (task) => {
      backgroundTasks.push(task);
    },
  });

  await Promise.all(backgroundTasks);

  res.writeHead(
    response.status,
    Object.fromEntries(response.headers.entries()),
  );
  res.end(Buffer.from(await response.arrayBuffer()));
});

server.listen(port, () => {
  console.log(`Slack webhook listening on http://localhost:${port}/api/webhooks/slack`);
  console.log("Expose with: npx ngrok http", port);
  console.log("Then set Slack Event Subscriptions URL to https://<tunnel>/api/webhooks/slack");
});
