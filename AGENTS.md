# lucasarango.space

- Never make a PR unless the developer explicitly asks you to do so.
- PR titles are conventional commits in plain language: `fix(web): new threads no longer spike CPU`. The body gives the problem in a sentence or two, then the fix, and ends with the model and harness that did the work.
- UI changes need before/after images. Motion or timing needs a short video. Upload PR evidence to GitHub; never commit it.
- Verify with `pnpm ci:local` (Node 26, Python 3 and Chrome Stable; about 40 seconds on macOS). It uses local résumé fixtures and skips live résumé and AI services and deployment checks.
- Use `zod` for API payloads and content schemas, `@ai-sdk/react` and `ai` for chat, and the existing `unified` / `remark` / `rehype` pipeline for Markdown.
- A new script (`scripts/`, `bin/`, `tools/`, root scripts, or a package script that runs one) is the last resort. First try a flag of a tool already in use, then its declarative config, a maintained plugin, a one-line package script, or a test in the existing runner. A custom script's first comment names the native option that could not do it and why. It has a test, and its PR quotes that comment.
- For general-purpose code, use a well-maintained, typed library, starting with existing dependencies. A PR that adds a dependency says why; a PR that hand-writes what a library covers names the library and why it did not fit.
- Each test names a specific behavior, a credible mistake it catches, and an independently justified expected result. Test contracts, not internal structure, and do not repeat implementation logic in assertions or mocks.
- Never delete or weaken a failing test just to make the suite pass.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
