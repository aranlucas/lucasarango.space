// The résumé API and the Ask model for the `verify` skill, on a free loopback port.
// `node test/fixtures/standin.ts PORT_FILE` writes the port to PORT_FILE when it is ready.
// Playwright's `route` cannot do this: the server makes these requests, not the browser.

import { readFile, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import path from "node:path";
import { text } from "node:stream/consumers";

import { z } from "zod";

const ChatRequest = z.object({
  messages: z.array(z.object({ role: z.string(), content: z.unknown() })).min(1),
});

const Address = z.object({ port: z.number() });

const Arguments = z.tuple([z.string()], {
  error: "Usage: node test/fixtures/standin.ts PORT_FILE",
});

type Delta = {
  role?: "assistant";
  content?: string;
  tool_calls?: {
    index: number;
    id: string;
    type: "function";
    function: { name: string; arguments: string };
  }[];
};

const [portFile] = Arguments.parse(process.argv.slice(2));

async function resume(url: string, response: ServerResponse) {
  if (url !== "/resume.json" && url !== "/resume.md") {
    response.writeHead(404).end();

    return;
  }

  response.end(await readFile(path.join(import.meta.dirname, "resume", url)));
}

/** Chat Completions: a question gets a `listPosts` call, and its result gets an answer. */
async function chat(request: IncomingMessage, response: ServerResponse) {
  const { messages } = ChatRequest.parse(JSON.parse(await text(request)));
  const last = messages.at(-1);
  const content = JSON.stringify(last?.content ?? "");
  const roles = messages.map((message) => message.role).join(",");
  process.stdout.write(`${roles} ${content.slice(0, 160)}\n`);

  if (content.includes("FAIL")) {
    response.writeHead(400, { "content-type": "application/json" });
    response.end('{"error":{"message":"secret provider detail"}}');

    return;
  }

  const send = (delta: Delta, finishReason: string | null = null) => {
    const chunk = {
      id: "1",
      object: "chat.completion.chunk",
      created: 1,
      model: "stub",
      choices: [{ index: 0, delta, finish_reason: finishReason }],
    };

    response.write(`data: ${JSON.stringify(chunk)}\n\n`);
  };

  response.writeHead(200, { "content-type": "text/event-stream" });

  if (last?.role === "user") {
    const call = { name: "listPosts", arguments: '{"query":"Kroger"}' };
    send({
      role: "assistant",
      tool_calls: [{ index: 0, id: "call-1", type: "function", function: call }],
    });
    send({}, "tool_calls");
  } else {
    const found = /grocer/iu.test(content) ? "grocery posts" : "nothing";
    send({ role: "assistant", content: `The tool returned ${found}. **Done.**` });
    send({}, "stop");
  }

  response.end("data: [DONE]\n\n");
}

const server = createServer((request, response) => {
  const answer =
    request.method === "GET" ? resume(request.url ?? "", response) : chat(request, response);

  answer.catch(() => {
    response.destroy();
  });
});

server.listen(0, "127.0.0.1");

await once(server, "listening");

await writeFile(portFile, String(Address.parse(server.address()).port));
