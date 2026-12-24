# lucasarango.space

[![CI](https://img.shields.io/github/actions/workflow/status/aranlucas/lucasarango.space/ci.yml?branch=main&label=CI)](https://github.com/aranlucas/lucasarango.space/actions/workflows/ci.yml)

[lucasarango.space](https://lucasarango.space) is Lucas Arango’s portfolio, résumé, and blog. The Ask popup answers questions about his work; browser agents can discover the same public content through WebMCP and Markdown routes.

## Local development

Use the Node.js version in [`.node-version`](.node-version) and the pnpm version in [`package.json`](package.json).

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Development runs through [Portless](https://github.com/vercel-labs/portless); open the URL printed by the command. Draft posts are visible only in development.

`pnpm check` runs type checking, lint, formatting, and unit/component tests. To run the full CI suite locally, install Google Chrome Stable for your platform. On a fresh Ubuntu runner, install Google's `.deb` for the machine's architecture with `apt install ./google-chrome-stable_current_*.deb` so its system libraries are installed too.

With Python 3 and Chrome installed, run `pnpm ci:local` for the full suite. It runs `pnpm check` and then `pnpm test:e2e`. Playwright serves the résumé fixtures on a free local port, builds the site, starts it on port 3014 and shuts down both servers after testing. No AI credentials are needed.

## Ask and résumé configuration

The site builds without AI credentials. To enable Ask locally, create `.env.local`:

```dotenv
ZEROROUTER_BASE_URL=https://zerorouter.fly.dev/v1
ZEROROUTER_API_KEY=...
# Optional; defaults to auto
ZEROROUTER_MODEL=auto
```

The base URL must expose ZeroRouter's OpenAI-compatible Chat Completions API. Keep credentials server-side. Missing configuration leaves Ask unavailable; the rest of the site remains usable.

Professional facts are maintained in the separate `aranlucas/resume` repository. This site fetches its public JSON and Markdown from `https://resume-api.aranlucas.workers.dev`, including during builds. Set `RESUME_API_URL` to another base URL for a local or alternate résumé service. The résumé repository calls `POST /api/revalidate` after deployment to mark the cached résumé stale; this endpoint intentionally needs no authentication because it only refreshes public data.

## Career Dig

The game at `/game` shares the résumé feed. Its seven-by-five field holds up to 35 roles, schools and projects. Click or tap soil to dig, or use the arrow keys or WASD and press Space. The journal keeps discoveries for the current round.

[The Blender source](assets/island.blend) contains the island, miner and tile meshes. The game places them by name. For a new export, clear object locations on a copy of the scene, retain vertex colors and export a binary glTF. Compress it with Meshopt while preserving each named mesh.

```sh
npx @gltf-transform/cli optimize /tmp/island.glb public/game/island.glb --compress meshopt --no-join --no-flatten --no-instance --no-simplify
```

## Browser-agent access

WebMCP exposes four read-only tools: `list_posts`, `read_post`, `get_resume`, and `list_projects`. Unsupported browsers retain normal navigation. Search accepts questions or keywords and matches words rather than synonyms; for example, `/blog/sitemap.md?query=grocery%20MCP&sort=relevance&limit=3`. See [`src/lib/site-agent-inputs.ts`](src/lib/site-agent-inputs.ts) for input contracts.

For manual local testing, enable `chrome://flags/#enable-webmcp-testing`. `pnpm test:e2e` exercises Chrome's native API with that feature enabled by the test configuration.

The public [origin-trial registration](https://developer.chrome.com/origintrials/#/registration/442038858738040833) is for `https://lucasarango.space` and expires **March 29, 2027** (2027-03-30 00:00 UTC). Renew before expiry, replace the default token in [`next.config.ts`](next.config.ts) or set `WEBMCP_ORIGIN_TRIAL_TOKEN` in the hosting build environment, then redeploy. An empty value omits the header. The token is public and enables only its registered origin, so localhost and preview deployments need their own testing setup.

## Writing

Add Markdown to `_posts/`; the filename becomes the URL slug. Keep published filenames stable when changing titles.

```md
---
title: Post title
date: 2026-09-25
summary: One sentence used in lists, the RSS feed, and link previews.
topics: [agents, mcp]
draft: true
---
```

Metadata is validated during the build: titles and summaries must be nonblank, dates must be real `YYYY-MM-DD` dates, and `draft` must be a boolean rather than a quoted string. Omitted `draft` means published. `topics` is optional and files the post under the writing page's filters; each must be one of the names in [`src/lib/topics.ts`](src/lib/topics.ts). [Pages CMS](.pages.yml) edits posts and the repository drafts in `docs/editorial/repository-drafts/`, which the site never reads.

### Projects

[`src/lib/projects.ts`](src/lib/projects.ts) lists the featured projects as the home page shows them. [`src/lib/project-pages.ts`](src/lib/project-pages.ts) holds the text of each `/projects/<slug>` page and its posts in reading order. To link a post to a project, add its slug to that project's `posts`; the post then links back to the project and suggests the project's other posts first. A draft can be listed early and appears once published. The build fails if a listed post or project doesn't exist, if a project has no page, or if two projects claim one post.

When a project changes, update its `status` and `now` from its README and set `checked` to that day.

See [PRODUCT.md](PRODUCT.md) for editorial boundaries, [DESIGN.md](DESIGN.md) for visual rationale, and [ROADMAP.md](ROADMAP.md) for proposed visitor-facing work. [Font provenance](src/app/fonts/README.md) includes the license and reproduction commands; [docs/performance.md](docs/performance.md) lists the loading decisions to keep and how to measure.
