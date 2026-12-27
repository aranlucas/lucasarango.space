# lucasarango.space

[![CI](https://img.shields.io/github/actions/workflow/status/aranlucas/lucasarango.space/ci.yml?branch=main&label=CI)](https://github.com/aranlucas/lucasarango.space/actions/workflows/ci.yml)

[Lucas Arango’s portfolio](https://lucasarango.space/) brings together project notes, a résumé and a technical blog. Visitors can ask about the same public material through the Ask panel. Browser agents can use WebMCP and the Markdown routes.

![Seattle and Mount Rainier above a ferry crossing Elliott Bay, printed in black pixels.](docs/images/seattle.jpg)

## Local development

Use the Node.js version in [`.node-version`](.node-version) and the pnpm version in [`package.json`](package.json).

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by the command. Draft posts are visible only in development.

With Python 3 and Google Chrome Stable installed, `pnpm ci:local` runs the full suite on port 3014. No AI credentials are needed.

## Configuration

`pnpm dev` runs through `varlock`, which reads [`.env.schema`](.env.schema) and fills the values from the `/lucasarango-space` folder of our Infisical (`dev`). Without an Infisical login, set `NO_INFISICAL=true` and use `.env.local`. To enable Ask, set these. Keep credentials server-side.

```dotenv
ZEROROUTER_BASE_URL=https://router.lucasarango.space/v1
ZEROROUTER_API_KEY=...
```

Professional facts live in the separate `sidequest-labs/resume` repository and are fetched from `https://resume-api.lucasarango.space`, including during builds. Set `RESUME_API_URL` to use another service.

The WebMCP [origin-trial token](https://developer.chrome.com/origintrials/#/registration/442038858738040833) expires **March 29, 2027**. Renew it, update [`next.config.ts`](next.config.ts), then redeploy. For manual local testing, enable `chrome://flags/#enable-webmcp-testing`.

## Writing

Add Markdown to `_posts/`; the filename becomes the URL slug, so keep published filenames stable.

```md
---
title: Post title
date: 2026-09-25
summary: One sentence used in lists, the RSS feed, and link previews.
topics: [agents, mcp]
draft: true
---
```

Omitted `draft` means published. `topics` is optional and uses the names in [`src/lib/topics.ts`](src/lib/topics.ts). [Pages CMS](.pages.yml) edits posts and the drafts in `docs/editorial/repository-drafts/`, which the site never reads.

Featured projects are in [`src/lib/projects.ts`](src/lib/projects.ts) and their pages in [`src/lib/project-pages.ts`](src/lib/project-pages.ts). To link a post to a project, add its slug to that project's `posts`. When a project changes, update its `status` and `now` from its README and set `checked` to that day.

## Career Dig assets

[The Blender source](assets/island.blend) contains the meshes for the game at `/game`, which places them by name. For a new export, clear object locations on a copy of the scene, retain vertex colors, export a binary glTF, then compress it:

```sh
npx @gltf-transform/cli optimize /tmp/island.glb public/game/island.glb --compress meshopt --no-join --no-flatten --no-instance --no-simplify
```

[Font provenance](src/app/fonts/README.md) includes the license and reproduction commands.
