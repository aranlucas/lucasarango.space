# Agents

Agents read the site as Markdown from the same addresses, and through four WebMCP tools in the visitor's browser.

## Sub-features

- Markdown by `Accept` header and by `.md` address
- WebMCP tools
- Errors that tell the agent what to change

## How to get to it (user POV)

Point an agent at any page, or use a browser agent on any page.

## Driving it with Playwright

Preconditions: baseline. Each line must show Markdown of that page.

```sh
markdown() { web -w '\n%{http_code} %{content_type}' -H 'accept: text/markdown' "$URL$1" | awk 'NR < 12 && /^(# |title:)/ && title == "" { title = $0 } END { print $0 " | " title }'; }
want '/' '200 text/plain; charset=utf-8 | # Lucas Arango' "$(markdown /)"
want '/blog' '200 text/markdown; charset=utf-8 | # Writing by Lucas Arango' "$(markdown /blog)"
want '/resume' '200 text/markdown; charset=utf-8 | title: "Lucas Arango résumé"' "$(markdown /resume)"
has 'post' '200 text/markdown; charset=utf-8 | title: "A website for every adventure"' "$(markdown /blog/a-website-for-every-adventure)"
has 'post, .md' '200 text/markdown; charset=utf-8 | title: "A website for every adventure"' "$(web -w '\n%{http_code} %{content_type}' "$URL/blog/a-website-for-every-adventure.md" | awk '/^title:/ { title = $0 } END { print $0 " | " title }')"
has 'project' '200 text/markdown; charset=utf-8 | title: "Roomform"' "$(markdown /projects/roomform)"
has 'a person gets HTML' '200 text/html' "$(web -o /dev/null -w '%{http_code} %{content_type}' "$URL/blog")"
```

The tools run in Chrome's own `document.modelContext`:

```sh
drive 'await page.goto(url); await page.waitForFunction(async () => (await document.modelContext.getTools()).length === 4)' > /dev/null
call() { drive "return page.evaluate(async ([name, input]) => { const context = document.modelContext; const tool = (await context.getTools()).find(tool => tool.name === name); return context.executeTool(tool, input).catch(() => context.executeTool(tool, JSON.stringify(input))); }, ['$1', $2])" | jq -r '(if .isError then "ERROR " else "" end) + .content[0].text'; }
want 'tools' '["get_resume","list_posts","list_projects","read_post"]' "$(drive 'return page.evaluate(async () => (await document.modelContext.getTools()).map(tool => tool.name).sort())')"
has 'list_posts' 'Showing 1 of 4 matching posts' "$(call list_posts '{ query: "Kroger", limit: 1 }')"
has 'read_post' 'title: "A website for every adventure"' "$(call read_post '{ post: "a-website-for-every-adventure" }')"
has 'list_projects' 'https://lucasarango.space/projects/roomform' "$(call list_projects '{}')"
has 'get_resume' 'BS, Computer Science, Seattle' "$(call get_resume '{}')"
```

Bad input comes back as `isError`, with a message that names the field:

```sh
want 'missing post' 'ERROR No post at "nope". Call list_posts for valid posts.' "$(call read_post '{ post: "nope" }')"
want 'no post here' "ERROR This tab isn't showing a post. Pass a post from list_posts." "$(call read_post '{}')"
has 'wrong type, read_post' 'ERROR Invalid read_post input: post' "$(call read_post '{ post: 42 }')"
has 'wrong type, list_posts' 'ERROR Invalid list_posts input: query' "$(call list_posts '{ query: 42 }')"
```

## Gotchas

- `/` serves `llms.txt`, so its type is `text/plain`.
- `document.modelContext` needs the two Chrome features that Doctor switches on in `browser.json`.
