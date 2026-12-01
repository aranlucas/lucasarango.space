# Repository review for the December 1, 2026 drafts

This pass covered the **71 repositories checked out locally** on December 1, 2026, read at each default branch as last fetched. Two of them are not Lucas's projects and are left out of the tables below without being named: a third-party commercial codebase, and a scaffold owned by another person. One private interview practice set is counted but not named. Repositories that exist only on GitHub were not reviewed. That includes the `digits-mcp` gateway, which split from the app repository on November 10.

It was editorial research. Nothing was built, run, or fetched from a deployed URL, so "tests" below means test files and CI configuration exist. This review supersedes the current-state claims in the [October 10 review](repository-review-2026-10-10.md) and adds to the [writing inventory](repository-writing-inventory.md); its confirmed personal context still applies.

## New drafts

Five themed drafts were added, all `draft: true` and dated December 1. Each claim was checked against a README, design note, source file, or commit in the named repositories. None contains a usage figure, outcome, or motive that the repositories don't state.

| Draft                                                                                                        | Repositories                                                                                     | Next personal detail                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [One standard for a lot of small repositories](../../_posts/one-standard-for-a-lot-of-small-repositories.md) | lucas-kit, oxforge, oxlint-plugin-anti-slop, shipshape-mcp, pr-bot                               | What prompted the December 1 test sweep, and has a pruned test been missed since? Which skills are in daily use? Is PR Bot installed beyond its own repository? |
| [Giving an agent my phone number](../../_posts/giving-an-agent-my-phone-number.md)                           | digits-app, digits-call-bridge-verify-agent                                                      | Why this project started, one real task a call or text handled, and whether the five-person pilot in the roadmap ran.                                           |
| [One sign-in for my side projects](../../_posts/one-sign-in-for-my-side-projects.md)                         | auth, plus its clients                                                                           | The moment that made per-project sign-in not worth it, and one outage or reconnect as it was experienced.                                                       |
| [Training tools that say what they don't know](../../_posts/training-tools-that-say-what-they-dont-know.md)  | garmin-mcp, fitpartner, stronglifts (Fivefold), set-and-signal, set-and-signal-unified           | Which of these Lucas trains with, whether Garmin data has arrived from a real watch, and whether the unified repository is the intended future.                 |
| [The answer key is in the level file](../../_posts/the-answer-key-is-in-the-level-file.md)                   | elsewhere-by-post, lanternwake, pocket-park, spoonworld, delivery-dash, starling-orbital-salvage | Who has played any of them, and what the October 1 batch was asked to do.                                                                                       |

### Decisions to make before publishing

- **Phone line.** The draft says only that the project is unofficial and not affiliated with the carrier. How much to say about its origins and the carrier's terms is Lucas's call. Its tool descriptions come from the last gateway snapshot in the app repository (`4a3af52`, November 10); recheck them against the gateway repository first.
- **Private sources.** The phone, sign-in, Fitpartner, and Fivefold repositories are private, so those drafts describe them without source links.
- **Cross-links.** The phone and training drafts link to the sign-in draft, and the sign-in draft links to the Roomform draft. Publish them in an order that keeps those links live, or remove them.
- **Dates.** All five carry the day they were written. Stagger them if they publish separately.
- **Fitness lineage.** The training draft calls Set & Signal a continuation of the openGym project, as its `NOTICE.md` does. Confirm that wording.
- **Authorship.** Lucas Kit is mostly upstream work. The draft names the upstream authors and limits Lucas's claim to the fork's recorded differences.

## Roomform draft updated

[Building Roomform from photos to a design](../../_posts/building-roomform-from-photos-to-a-design.md) was corrected against the current repository and remains a draft:

- Links now use `aranlucas/interior-design`, the repository's current name.
- Scale guidance relates sizes to familiar objects and to each measured side, replacing the share-of-a-wall example.
- The AI layout path now estimates camera positions, with the README's caveat that they are guesses.
- Heavy work shares one server-wide slot, and a busy request is refused instead of queued.
- An opt-in, billed generation evaluation exists.

Not rechecked: the screenshot predates the November 11 workspace redesign.

## Corrections the published posts need

These were found but **not applied**. Published posts were left untouched in this pass.

| Post                                                                                                                           | Claim in the post                                                          | Current state                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [The grocery MCP server behind my Ask DoorDash pitch](../../_posts/the-first-ask-doordash-prototype-was-an-mcp-server.md)      | 13 tools; Kroger OAuth per deployment; bring your own Kroger developer app | 18 tools, with saved meal plans. Sign-in and Kroger tokens come from the shared Auth Worker, so the "running your own" steps are wrong. Legacy shopping records were not migrated to new identities. |
| [One plugin repo for all my MCP servers](../../_posts/one-plugin-repo-for-all-my-mcp-servers.md)                               | The grocery skill has drifted from the server; a contract check is next    | Fixed November 11. Each plugin can pin tool names in `mcp-tools.json`, and the sync script rejects a skill that names a tool outside it. The `#kroger-product-search` anchor is dead.                |
| [Practicing system design with an AI on the whiteboard](../../_posts/practicing-system-design-with-an-ai-on-the-whiteboard.md) | GitHub sign-in and a GitHub OAuth app in setup (three places)              | Sign-in moved to the shared OIDC service on October 23. A sidebar Interviewer for solo practice was added. Old GitHub-owned libraries are separate from the new accounts.                            |
| [Returning to projects I thought I was done with](../../_posts/returning-to-projects-i-thought-i-was-done-with.md)             | Shipshape ranks repositories from public signals and is read-only          | Replaced October 15 by an owner-only practices dashboard that reads private repositories through a GitHub App and ranks failing practices. The new standards draft describes it.                     |
| Same post                                                                                                                      | `software-eng` still needs its database and setup checked                  | Now HomeSense, with a Compose stack, migrations, accounts, and CI browser tests. Physical probe reads are still unverified.                                                                          |
| Same post                                                                                                                      | Better Bracket's README documents a CodeIgniter 2 to 4 rewrite             | The README doesn't say that. A November 6 audit also found and fixed three confirmed defects in the modernized app, which qualifies the modernization paragraph.                                     |
| [Building custom apps for my girlfriend's oral boards](../../_posts/different-interfaces-for-dental-practice-and-play.md)      | The web page sets up a case and the device runs the interview              | Browser and device are separate complete clients. Web-to-device handoff is a proposal. Six questions applies to the device only; the browser allows three to ten.                                    |
| [An agent needs somewhere to work](../../_posts/an-agent-needs-somewhere-to-work.md)                                           | Agents Mobile syncs Android Health Connect through the gateway             | Removed October 16 with the move to Expo SDK 58.                                                                                                                                                     |
| [Building my own interview practice environment](../../_posts/building-my-own-interview-practice-environment.md)               | `rippling-tech-screen` has two backend problems                            | Three, with the logger exercise now in CI.                                                                                                                                                           |

Six links across the grocery, plugin, and draft DoorDash posts use `aranlucas/ai-shopping-mcp`. The repository is now `aranlucas/grocery-shopping-mcp` and the old name redirects. [`src/lib/projects.ts`](../../src/lib/projects.ts) has the same old name, and the old Roomform name.

The travel, grocery-cart, and presentation posts had additions but no contradicted claims.

## Inventory and disposition

Visibility is the authenticated GitHub result on December 1. Ten repositories now live under the `sidequest-labs` organization; all ten are private and no post links to them.

| Repository                      | Visibility | Article or decision                                                                                                   |
| ------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------- |
| agents                          | Public     | [An agent needs somewhere to work](../../_posts/an-agent-needs-somewhere-to-work.md)                                  |
| agents-mobile                   | Public     | Same; needs the Health Connect correction                                                                             |
| ai-shopping-mcp                 | Public     | Grocery posts; renamed `grocery-shopping-mcp`, needs corrections                                                      |
| auth                            | Private    | **New:** [One sign-in for my side projects](../../_posts/one-sign-in-for-my-side-projects.md)                         |
| better-bracket                  | Public     | [Returning to projects](../../_posts/returning-to-projects-i-thought-i-was-done-with.md); needs correction            |
| cavity-game                     | Public     | [Oral boards apps](../../_posts/different-interfaces-for-dental-practice-and-play.md)                                 |
| delivery-dash                   | Public     | **New:** [The answer key is in the level file](../../_posts/the-answer-key-is-in-the-level-file.md)                   |
| dentistry-finetune              | Public     | Oral boards apps; no later runs committed, result unchanged                                                           |
| digits-call-bridge              | Private    | **New:** [Giving an agent my phone number](../../_posts/giving-an-agent-my-phone-number.md); remote is `digits-app`   |
| digits-call-bridge-verify-agent | Private    | Same draft, as the end-to-end check; not described in detail                                                          |
| elsewhere-by-post               | Public     | **New:** The answer key is in the level file                                                                          |
| fitpartner                      | Private    | **New:** [Training tools](../../_posts/training-tools-that-say-what-they-dont-know.md)                                |
| garmin-friend-finder            | Public     | Returning to projects; unrelated to garmin-mcp                                                                        |
| garmin-mcp                      | Public     | **New:** Training tools                                                                                               |
| grocery-agent-mobile            | Public     | [From meal ideas to a grocery cart](../../_posts/from-meal-ideas-to-a-grocery-cart.md)                                |
| happy-birthday-yani             | Private    | Unwritten: a personal gift with private photos                                                                        |
| holdfast-local                  | Public     | Mentioned in Returning to projects. Enough for its own piece on date arithmetic and refusing to infer merchant policy |
| interior-design                 | Public     | [Roomform draft](../../_posts/building-roomform-from-photos-to-a-design.md), updated in this pass                     |
| janella-cookbook                | Public     | From meal ideas to a grocery cart; new MCP endpoint and default embeddings not yet mentioned                          |
| keyboard-studio                 | Public     | An agent needs somewhere to work                                                                                      |
| lanternwake                     | Public     | **New:** The answer key is in the level file                                                                          |
| leavewell-departure-planner     | Public     | [A website for every adventure](../../_posts/a-website-for-every-adventure.md)                                        |
| leetcode                        | Private    | [Interview practice](../../_posts/building-my-own-interview-practice-environment.md); new Python track not mentioned  |
| live-auction                    | Public     | An agent needs somewhere to work                                                                                      |
| lucas-kit                       | Public     | **New:** [One standard](../../_posts/one-standard-for-a-lot-of-small-repositories.md)                                 |
| lucas-plugins                   | Public     | [One plugin repo](../../_posts/one-plugin-repo-for-all-my-mcp-servers.md); needs correction                           |
| lucasarango.space               | Public     | [One source for the ways I present my work](../../_posts/one-source-for-the-ways-i-present-my-work.md)                |
| machine-learning                | Private    | Returning to projects                                                                                                 |
| multiplayer-chat                | Public     | An agent needs somewhere to work                                                                                      |
| neetcode-submissions            | Public     | Interview practice                                                                                                    |
| obsidian                        | Private    | Unwritten: a private vault with little engineering to describe                                                        |
| onsite-lab                      | Private    | Interview practice                                                                                                    |
| oral-boards                     | Private    | Oral boards apps                                                                                                      |
| oxforge                         | Public     | **New:** One standard                                                                                                 |
| oxlint-plugin-anti-slop         | Public     | **New:** One standard                                                                                                 |
| pantry-pulse                    | Public     | From meal ideas to a grocery cart                                                                                     |
| paper-options-lab               | Public     | Mentioned in Returning to projects. Pairs with trading-mcp for a piece on paper and live boundaries                   |
| pediatric-interviewer-esp32     | Public     | Oral boards apps; needs correction                                                                                    |
| petsitter                       | Private    | Held. The strongest unwritten story: local detection and conservative pet identity. Needs Lucas's account of real use |
| pocket-park                     | Public     | **New:** The answer key is in the level file                                                                          |
| pr-bot                          | Public     | **New:** One standard                                                                                                 |
| raleigh-travel                  | Public     | A website for every adventure; README now says the trip has passed                                                    |
| react-hook-form-mantine         | Public     | Returning to projects                                                                                                 |
| reminder                        | Public     | Returning to projects                                                                                                 |
| repository-reels                | Public     | One source for the ways I present my work                                                                             |
| resume                          | Private    | One source for the ways I present my work                                                                             |
| resume-carlos                   | Private    | Same; still plain LaTeX                                                                                               |
| resume-chat                     | Public     | Same; model provider changed, not mentioned                                                                           |
| resume-template                 | Public     | Same                                                                                                                  |
| resume-yani                     | Private    | Same                                                                                                                  |
| rippling-tech-screen            | Private    | Interview practice; needs the count fixed                                                                             |
| samsara-java-screen-practice    | Private    | Interview practice                                                                                                    |
| set-and-signal                  | Public     | **New:** Training tools; also in An agent needs somewhere to work                                                     |
| set-and-signal-unified          | Public     | **New:** Training tools                                                                                               |
| shipshape-mcp                   | Public     | **New:** One standard; the Returning to projects paragraph is out of date                                             |
| snaphaul                        | Public     | Held: needs an actual item, its listing, and the corrections                                                          |
| software-eng                    | Private    | Returning to projects; needs correction                                                                               |
| spoonworld                      | Public     | **New:** The answer key is in the level file                                                                          |
| spring-todo-api                 | Public     | Returning to projects                                                                                                 |
| starling-orbital-salvage        | Public     | **New:** The answer key is in the level file                                                                          |
| stronglifts                     | Private    | **New:** Training tools, as Fivefold                                                                                  |
| system-design-chatgpt           | Public     | [Whiteboard post](../../_posts/practicing-system-design-with-an-ai-on-the-whiteboard.md)                              |
| system-design-companion         | Public     | Whiteboard post; needs the sign-in correction                                                                         |
| trading-mcp                     | Public     | Held: order reconciliation and the missing preview step make a real safety story. No returns or live trading inferred |
| trailbraid                      | Public     | A website for every adventure                                                                                         |
| traverse                        | Private    | A website for every adventure                                                                                         |
| trvl                            | Private    | A website for every adventure                                                                                         |
| vienna-travel                   | Public     | A website for every adventure                                                                                         |

## Still unwritten, and what each needs

- **petsitter:** a pet monitor that detects locally and matches pets conservatively. It also sends a few small frames per moment to a remote vision service for summaries, which the README discloses. An article needs that tension stated, plus one real night of use.
- **holdfast-local:** well-reasoned date handling and a refusal to build in merchant rules. Needs to know whether it holds real receipts.
- **trading-mcp and paper-options-lab:** one is structurally paper-only, and the other defaults to paper but can reach a live brokerage account. That contrast is the article. Do not imply live trading.
- **snaphaul:** asking prices are not sold prices, and the generation allowance is advisory. Needs one real listing.
- **The October 1 batch:** eleven first commits in 41 minutes. The games draft covers it briefly. A fuller account needs the original task from Lucas.

## Evidence and limits

- Counts come from the local checkouts: 50 package manifests depend on Oxforge, 53 `AGENTS.md` files carry the native-first section, and 67 default branches have a test-pruning commit dated December 1.
- The 28-call session figures are from the phone project's own research note for October 23, which describes one account and one recipient phone.
- The games' hosted URLs were not opened. Only the Elsewhere draft link is given, because its README states it.
- No session, purchase, call recipient, training log, player, or outcome was invented. Where a draft needs one, the question is in the table above.
