# Roadmap

Each item says what a visitor (a recruiter, an engineer, or a browser agent) can do once it ships.

## Now

- Ask finds the right post for a question: its `listPosts` tool takes the same `query` as WebMCP `list_posts`, instead of reading the whole catalog every time.

## Next

- A post corrected after publishing shows an "Updated" date, and the feed carries it.

## Later

- The grocery, whiteboard and plugin pages each show a screenshot, as Roomform's does.
- A short `/now` page says what Lucas is building and which roles he wants, also listed in `llms.txt`.

## Known bugs

- `/api/chat` accepts assistant messages of any size, so one request can push megabytes of text into the model prompt.
- `/api/chat` has no per-client rate limit, so one client can use up the shared ZeroRouter quota.
- Published posts have claims that are out of date: the grocery MCP tool count and setup, the plugin repo's missing contract check, the whiteboard's GitHub sign-in, Shipshape, the oral-boards web-to-device handoff, Agents Mobile's Health Connect sync, and the count of `rippling-tech-screen` problems.
