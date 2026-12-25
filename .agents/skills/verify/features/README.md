# Features

| File | Covers | Run it for a change to |
| --- | --- | --- |
| [ask.md](ask.md) | The Ask popup, the real agent and its tool, a model failure | `components/chat`, `lib/ai`, `api/chat` |
| [writing.md](writing.md) | Archive search, a post, the reading receipt, feeds | `blog`, `receipt`, `lib/post*`, `_posts` |
| [career-dig.md](career-dig.md) | The game | `game` |
| [pages.md](pages.md) | Projects, résumé, 404, page widths | `projects`, `resume`, `page.tsx`, styles |
| [agents.md](agents.md) | Markdown routes and WebMCP tools | `site-agent-*`, `*.md` routes, `next.config.ts` |

Baseline for every file: Launch and Doctor passed in this shell, and Helpers are loaded. The files do not depend on each other.

Proof rules: a `want` or `has` line proves a step only when it says `ok`. Expected values are written out, not read from the app. A picture counts after you have opened it.
