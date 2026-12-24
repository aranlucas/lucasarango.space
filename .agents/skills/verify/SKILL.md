---
name: verify
description: Verify lucasarango.space by running the production build with résumé fixtures and a loopback model gateway, then driving the blog, Ask popup, Career Dig game, Markdown routes and WebMCP tools. Use before shipping a change to src/, _posts/ or next.config.ts; skip for docs-only or test-only changes.
---

# Verify lucasarango.space

`pnpm ci:local` covers the suites, and its browser tests fake `/api/chat`. This also drives the real Ask agent, including a tool call, against a stand-in gateway. No secrets. Needs Python 3 and Google Chrome. Run everything from the repository root in one shell.

## Launch

```sh
OUT=$(mktemp -d)
cat > $OUT/gateway.mjs <<'JS'
// Speaks the Chat Completions stream: first call asks for listPosts, the next one answers.
import { createServer } from "node:http";
createServer(async (request, response) => {
  let body = "";
  for await (const part of request) body += part;
  const { messages } = JSON.parse(body);
  const last = messages.at(-1);
  console.log(messages.map((message) => message.role).join(","), JSON.stringify(last.content).slice(0, 160));
  if (body.includes("FAIL")) return response.writeHead(400, { "content-type": "application/json" }).end('{"error":{"message":"secret provider detail"}}');
  const send = (delta, finish_reason = null) => response.write(`data: ${JSON.stringify({ id: "1", object: "chat.completion.chunk", created: 1, model: "stub", choices: [{ index: 0, delta, finish_reason }] })}\n\n`);
  response.writeHead(200, { "content-type": "text/event-stream" });
  if (last.role === "user") {
    send({ role: "assistant", tool_calls: [{ index: 0, id: "call-1", type: "function", function: { name: "listPosts", arguments: '{"query":"Kroger"}' } }] });
    send({}, "tool_calls");
  } else {
    send({ role: "assistant", content: `The tool returned ${last.content.length > 200 ? "posts" : "nothing"}. **Done.**` });
    send({}, "stop");
  }
  response.end("data: [DONE]\n\n");
}).listen(4417, "127.0.0.1");
JS
node $OUT/gateway.mjs > $OUT/gateway.log 2>&1 & GATEWAY=$!
python3 -m http.server 4416 --bind 127.0.0.1 --directory test/fixtures/resume > $OUT/resume.log 2>&1 & RESUME=$!
export RESUME_API_URL=http://127.0.0.1:4416 ZEROROUTER_BASE_URL=http://127.0.0.1:4417/v1 ZEROROUTER_API_KEY=stub
pnpm install --frozen-lockfile && pnpm build
pnpm exec next start --hostname 127.0.0.1 --port 4406 > $OUT/app.log 2>&1 & APP=$!
curl -s -o /dev/null -w '%{http_code}\n' --retry 40 --retry-delay 1 --retry-connrefused http://127.0.0.1:4406/
echo '{"browser":{"launchOptions":{"channel":"chrome","args":["--enable-features=WebMCP,WebMCPTesting"]}}}' > $OUT/pw.json
pw() { (cd "$OUT" && npx -y @playwright/cli@latest -s=site "$@"); }
```

Ready at `200`. Ports 4406, 4416 and 4417 must be free. `$OUT/app.log` must say `Ready`.

## Drive

1. Ask, through the real route and agent. Expect `The tool returned posts. Done.`, and gateway roles `system,user` then `system,user,assistant,tool`. A provider failure shows a generic message, never `secret provider detail`.

   ```sh
   ask() { pw fill "getByRole('textbox', { name: 'Your question' })" "$1" > /dev/null; pw click "getByRole('button', { name: 'Ask', exact: true })" > /dev/null; sleep 3; pw --raw run-code "async page => page.getByRole('dialog').innerText()"; }
   pw open --config=pw.json http://127.0.0.1:4406/
   pw click "getByRole('button', { name: 'Ask about my work', exact: true })"
   ask "Did he build a grocery tool?"; cat $OUT/gateway.log
   pw screenshot --filename=ask.png
   pw click "getByRole('button', { name: 'New conversation' })"; ask "FAIL please"
   curl -s -w ' %{http_code}\n' -d '{"messages":[{"id":"1","role":"system","parts":[]}]}' http://127.0.0.1:4406/api/chat
   ```

2. Browser-agent tools, natively in Chrome. Expect four tools and one post, then two `isError` results (exit 1) naming the bad field and the missing post.

   ```sh
   pw goto http://127.0.0.1:4406/; pw webmcp-list
   pw webmcp-call list_posts --params '{"query":"Kroger","limit":1}'
   pw webmcp-call list_posts --params '{"query":42}'
   pw webmcp-call read_post --params '{"post":"nope"}'
   ```

3. Writing: search the archive, miss, then a 404. Expect a result count above 0, `No posts matched`, and `404`.

   ```sh
   pw goto http://127.0.0.1:4406/blog
   pw fill "getByLabel('Search writing')" Kroger; pw --raw eval "document.querySelectorAll('main a[href^=\"/blog/\"]').length"
   pw fill "getByLabel('Search writing')" zzzxq; pw find "No posts matched"
   curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:4406/blog/no-such-post
   ```

4. The same URLs serve Markdown to agents. Expect `200 text/markdown` on every line; `/` serves `llms.txt`, so it says `text/plain`.

   ```sh
   for p in / /blog /resume /blog/a-website-for-every-adventure /projects/roomform; do curl -s -o /dev/null -w "%{http_code} %{content_type} $p\n" -H 'accept: text/markdown' http://127.0.0.1:4406$p; done
   curl -s -o /dev/null -w '%{http_code} %{content_type} .md\n' http://127.0.0.1:4406/blog/a-website-for-every-adventure.md
   ```

5. Career Dig at phone width. Dig and move with the keyboard; the status text must change. Look at the picture: an island and a miner, not a blank canvas. The only console errors allowed are the two `/_vercel/` scripts, which exist only on Vercel.

   ```sh
   pw resize 320 844; pw set-reduced-motion reduce; pw goto http://127.0.0.1:4406/forest
   pw --raw run-code "async page => { await page.locator('canvas').waitFor(); await page.waitForTimeout(3000); const s = page.getByRole('status'); const out = [page.url(), await s.innerText()]; await page.keyboard.press('ArrowRight'); await page.keyboard.press('Space'); await page.waitForTimeout(500); return [...out, await s.innerText()] }"
   pw screenshot --filename=game.png
   pw console error
   ```

For a new post, also open its page and check `/feed.xml`, `/sitemap.xml` and `/llms.txt` list it; a `draft: true` post must be in none of them. Answer quality needs a real `ZEROROUTER_API_KEY`, so ask the user.

## Clean up

```sh
pw close; kill $APP $RESUME $GATEWAY; unset RESUME_API_URL ZEROROUTER_BASE_URL ZEROROUTER_API_KEY
```

Screenshots stay in `$OUT`.

## Report

List the journeys driven, the values printed, and the screenshot paths. Say that the model gateway and résumé were fixtures. If the build or start failed, quote the error from the terminal or `$OUT/app.log`.
