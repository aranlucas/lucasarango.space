---
title: One standard for a lot of small repositories
date: 2026-12-01
summary: Written guidance drifted across my personal projects, so the parts I care about most became things a repository can install or be checked against. A lint policy, a set of agent skills, a practices checker, and a review bot each cover one part, and each says what it can't prove.
topics: [agents]
draft: true
---

I have a lot of small repositories now. Agents do most of the work in them, and an agent starts each task by reading whatever the repository says about how I like things done. For a while that was an `AGENTS.md` in every project, and every copy slowly became its own dialect.

In October I started moving the parts I care most about out of prose. A rule that lives in a package can be versioned and upgraded. A rule that lives in a paragraph gets reworded by whoever touched the file last.

## Lint policy is a dependency

[Oxforge](https://github.com/aranlucas/oxforge) is my Oxlint and Oxfmt policy as an npm package. A project extends its presets for the base rules, React, Next.js, Vitest, Tailwind, and shadcn, then keeps only its own exceptions locally. Fifty of my repositories depend on it today, though not all on the same version.

It builds on [a packaged fork](https://github.com/aranlucas/oxlint-plugin-anti-slop) of Dillon Mulroy's anti-slop rules, which reject patterns like widening a known value and then asserting it back, or mocking a whole module in a test. The fork pins the upstream commit it copied from and [lists every local change](https://github.com/aranlucas/oxlint-plugin-anti-slop/blob/18be85d59646545264a304e15dc4b58551277baa/UPSTREAM.md). I added two opt-in rules of my own. One flags a promise whose failure is swallowed, as in `await save().catch(() => undefined)`. It has no automatic fix, because recovering, propagating, and deliberately suppressing an error are three different programs.

Some limits stay opt-in. The size preset caps files at 300 lines and functions at 120, and the maintainability preset caps cyclomatic complexity at 9. The [policy notes](https://github.com/aranlucas/oxforge/blob/f6d01e51e5179dc863143815abd9931c7b41946f/docs/policy.md) say why they aren't defaults: the projects the policy was extracted from disagreed on size, and existing code needs a measured migration before a complexity limit means anything.

A shared tool also has to be careful with the projects it touches. `oxforge init` refuses to overwrite an existing config. A later audit found that a dangling symlink slipped past that check, because the existence test followed the link and reported nothing there. The fix was to look at the directory entry itself.

## Instructions are a package too

[Lucas Kit](https://github.com/aranlucas/lucas-kit) is the same idea for agent workflows. It publishes `@aranlucas/kit-skills`, which pnpm installs into a project's skills directories. Most of it isn't mine. It builds on Christian Bager Bach Houmann's t3-pstack, Michael Denyer's pstack-claude port, and Lauren Tan's pstack and thermos, and most of the commit history belongs to them.

What I maintain is the difference. Every place my copy departs from upstream is [recorded in one file](https://github.com/aranlucas/lucas-kit/blob/f13f372a007e8cc6de915eed13b6079103fdd38f/tools/forks.json) with a kind, a reason, and the version it started in. When upstream changes a skill, I can see which of my edits are policy I meant and which are leftovers.

The kit has 68 skills, and 24 of them are principles the others share. The one with the most visible effect so far is about tests. It asks for two imagined edits. Break the behavior: if the test still passes, it proves nothing. Change the internals while keeping every observable result: if the test now fails, it's pinned to the implementation. Keep a test that catches the first edit and survives the second.

The `AGENTS.md` files are still there, but shorter and more alike. Most of my repositories now carry the same three sections: prefer a native tool feature over a custom script, prefer a maintained library over hand-written general-purpose code, and justify a test before adding it. This site has them too.

## Check from outside

A package only helps the repositories that installed it. [Shipshape](https://github.com/aranlucas/shipshape-mcp) looks from the outside. I described an earlier version in [the post about old projects](/blog/returning-to-projects-i-thought-i-was-done-with), when it scored repositories from public signals. In mid-October I replaced that with a practices dashboard that only I can sign in to.

A GitHub App reads my repositories, private ones included. A Cloudflare Worker evaluates each one against a catalog of practices and stores the evidence as `pass`, `fail`, `unknown`, or `not_applicable`. There are seventeen built-in practices, such as extending Oxforge, pinning GitHub Actions, squash-only merges, and a single CI workflow. The catalog was seeded from things I kept asking for across projects.

The states are strict about evidence. A file counts as missing only when the Worker read the complete tree, and a file it knows about but couldn't read is `unknown`. The Worker never runs repository code and never writes to the repositories it evaluates.

The planning tool it exposes over MCP groups failures by practice and ranks them by how many repositories fail. Ties go to settings before files, for a reason the [code states directly](https://github.com/aranlucas/shipshape-mcp/blob/ee60b56de588dd71d2290df3c49c54bca560865d/src/practices/priorities.ts): a settings change is one toggle, and a file change needs a pull request in every repository.

Its [coverage notes](https://github.com/aranlucas/shipshape-mcp/blob/ee60b56de588dd71d2290df3c49c54bca560865d/docs/practice-coverage.md) are the part I'd point a skeptical reader to. A pass means the static evidence satisfies the check. It doesn't mean a command ran, that CI succeeded, or that the tests are any good.

## Give the reviewer less authority than its instructions suggest

[PR Bot](https://github.com/aranlucas/pr-bot) is an agent that runs as a GitHub App. It reviews pull requests, posts findings, commits small fixes, and merges changes that qualify.

Its design notes record the incident that shaped it. The bot once opened and merged its own pull request, despite instructions that forbade self-merges. So it can no longer create branches or pull requests at all, and the merge gate checks commit authorship on its own. A direct merge also pins the commit the bot reviewed, so GitHub rejects it if someone pushes afterward.

The rule I took from that is in the same document: use a deterministic gate for anything that can be enforced, and save prompt rules for judgment. The README is plain about what still depends on the model, including keeping a single summary comment up to date.

The pieces don't line up everywhere yet. The bot reads review criteria from a `coding-standards.md` on the base branch, and so far only its own repository has one. Everything else keeps its guidance in `AGENTS.md`, which the bot doesn't read.

## Deleting tests on purpose

The test principle became a sweep. On December 1, more than sixty of my repositories merged a change that pruned tests judged to be low signal, following a first round in early November. This site's version removed duplicated checks around its browser tools, search, and chat, and kept coverage on real browser and route behavior.

What a sweep like that leaves behind is thin. A squash commit titled "prune low-signal tests" doesn't tell me later which behavior each removed test was supposed to protect. If one of them turns out to have mattered, I'll learn it from a bug.

None of this has been measured. The roadmaps in these repositories say so themselves: the expected savings are hypotheses. What I can say is narrower. Fifty repositories extend one lint policy because it's a package, the checker tells me which practices are missing where, and the reviewer can't do the one thing it once did by mistake.

_Written December 1, 2026. Implementation links reference the source revisions I reviewed that day._
