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
const { chat, novu } = await createSlackBot();

async function sendResponse(
  res: import("node:http").ServerResponse,
  response: Response,
) {
  res.writeHead(
    response.status,
    Object.fromEntries(response.headers.entries()),
  );
  res.end(Buffer.from(await response.arrayBuffer()));
}

const server = createServer(async (req, res) => {
  if (req.method !== "POST" || !req.url) {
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
  const waitUntil = (task: Promise<unknown>) => {
    backgroundTasks.push(task);
  };

  if (req.url === "/api/webhooks/novu") {
    if (!novu) {
      res.writeHead(503).end("Novu not configured");
      return;
    }

    const response = await novu.handleWebhook(request, { waitUntil });
    await Promise.all(backgroundTasks);
    await sendResponse(res, response);
    return;
  }

  if (req.url === "/api/webhooks/slack") {
    if (!chat.webhooks.slack) {
      res.writeHead(503).end("Slack not configured");
      return;
    }

    const response = await chat.webhooks.slack(request, { waitUntil });
    await Promise.all(backgroundTasks);
    await sendResponse(res, response);
    return;
  }

  res.writeHead(404).end("Not found");
});

server.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
  if (novu) {
    console.log(`Novu bridge: POST http://localhost:${port}/api/webhooks/novu`);
  }
  if (chat.webhooks.slack) {
    console.log(`Slack webhook: POST http://localhost:${port}/api/webhooks/slack`);
  }
  console.log("Run with tunnel: npm run dev:novu");
});
