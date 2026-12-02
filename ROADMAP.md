# Roadmap

Each item says what a visitor (a recruiter, an engineer, or a browser agent) can do once it ships.

## Now

- Ask finds the right post for a question: its `listPosts` tool takes the same `query` as WebMCP `list_posts`, instead of reading the whole catalog every time.
- Every project on the home page says what works today (hosted app, source only, prototype) and gives one next step: try it, read the story, or view the source.

## Next

- Readers filter the writing page by topic (agents, MCP, groceries, travel, interview practice), and `list_posts` and `/blog/sitemap.md` accept the same topic.
- A post corrected after publishing shows an "Updated" date, and the feed carries it.
- Each post ends with two related posts, so a reader who came for one project finds the next one.

## Later

- Each featured project gets its own page with status, screenshots and its posts, also served as Markdown at `/projects/<slug>.md`.
- A short `/now` page says what Lucas is building and which roles he wants, also listed in `llms.txt`.

## Known bugs

- `/api/chat` accepts assistant messages of any size, so one request can push megabytes of text into the model prompt.
- `/api/chat` has no per-client rate limit, so one client can use up the shared FreeLLMAPI quota.
- `src/lib/projects.ts` links two repositories by old names (`ai-shopping-mcp`, `ikea-interior-design`); GitHub redirects them for now.
- Published posts have claims that are out of date: the grocery MCP tool count and setup, the plugin repo's missing contract check, the whiteboard's GitHub sign-in, Shipshape, the oral-boards web-to-device handoff, Agents Mobile's Health Connect sync, and the count of `rippling-tech-screen` problems.
