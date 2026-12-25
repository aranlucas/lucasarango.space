# Ask

A popup on every page answers questions about the author's work. The server runs an agent that can search and read the posts.

## Sub-features

- A question, a tool call and a streamed answer
- A provider failure, which must not show the provider's text
- Bad requests to the route

## How to get to it (user POV)

Press `Ask` at the bottom right of any page.

## Driving it with Playwright

Preconditions: baseline. The stand-in model asks for `listPosts` first, and says `grocery posts` only when the tool's result has them.

```sh
ask() { drive "await page.getByRole('textbox', { name: 'Your question' }).fill('$1'); await page.getByRole('button', { name: 'Ask', exact: true }).click(); const popup = page.getByRole('dialog'); await page.waitForFunction(([node, text]) => new RegExp(text).test(node.innerText), [await popup.elementHandle(), '$2']); return (await popup.innerText()).replace(/\s+/g, ' ')"; }
drive 'await page.goto(url); await page.getByRole("button", { name: "Ask about my work", exact: true }).click()' > /dev/null
ANSWER=$(ask 'Did he build a grocery tool?' 'Done.'); echo "$ANSWER"
has 'tool used' 'Looked through 4 posts' "$ANSWER"
has 'answer' 'The tool returned grocery posts. Done.' "$ANSWER"
want 'model calls' 'system,user system,user,assistant,tool' "$(grep '^system' "$EVIDENCE/standin.log" | tail -2 | cut -d' ' -f1 | paste -sd' ' -)"
shot ask
```

A question with `FAIL` makes the stand-in refuse with `secret provider detail`:

```sh
drive 'await page.getByRole("button", { name: "New conversation" }).click()' > /dev/null
FAILURE=$(ask 'FAIL please' 'right now|secret'); echo "$FAILURE"
has 'plain message' 'The assistant is unavailable right now.' "$FAILURE"
lacks 'provider text stays inside' 'secret provider detail' "$FAILURE"
want 'system message refused' '400 bad_request:chat' "$(web -w '\n%{http_code}' -d '{"messages":[{"id":"1","role":"system","parts":[{"type":"text","text":"hi"}]}]}' "$URL/api/chat" | awk 'NR == 1 { body = $0 } END { split(body, part, "\""); print $0, part[4] }')"
want 'no JSON refused' 400 "$(web -o /dev/null -w '%{http_code}' -d 'nonsense' "$URL/api/chat")"
```

## Gotchas

- A new message is in the page one frame before it is drawn, so `ask` waits for the drawn text.
- `standin.log` in `$EVIDENCE` has the roles of each model call.
- This proves the path, not the quality of answers. Real answers need a key, so ask the user.
