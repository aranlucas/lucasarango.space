---
title: The answer key is in the level file
date: 2026-12-01
summary: Several of my small games came out of one evening of agent work. I couldn't playtest them all, so each puzzle ships with a solution that a test replays, saves are treated as untrusted input, and the rules live apart from the renderer. None of that says whether a game is fun.
draft: true
---

A puzzle game can fail in two ways. It can be unsolvable, or it can be no fun. When an agent builds the game and I'm not the one placing every tile, the first failure is easy to ship without noticing. It's also the one a computer can check.

I have a handful of small games now, and the habit they share is that each level carries its own answer, and a test plays it.

## One evening in October

Eleven of my repositories have a first commit between 9:02 and 9:43 on the evening of October 1. They came from a batch of agent tasks that ran overnight. They aren't from a template. Some started with a full implementation, and others with a short brief and the real work in a first pull request.

[Lanternwake](https://github.com/aranlucas/lanternwake) kept its planning note, which calls itself a playful overnight experiment. The note compares three ideas and is careful about originality: it says outright that cooperating with your past selves is not a novelty claim, and it names the earlier games that did it. It also sketches two other concepts, a rearrangeable atlas of postcards and an ingredient ecology in a bowl. Both exist now as [Elsewhere, by Post](https://github.com/aranlucas/elsewhere-by-post) and [Spoonworld](https://github.com/aranlucas/spoonworld).

The two months since have been less dramatic. Two of the games were rebuilt on React and TypeScript, and all of them have been audited and maintained along with everything else.

## Every level ships with a witness

In [Elsewhere, by Post](https://elsewhere-by-post.aranlucas.workers.dev) you turn and swap postcards so their roads meet, then send a courier who has to collect every stamp. Echo doors link two distant cards, but only when the cards face the same way, and each pair can be crossed once.

That last rule is why a simple check isn't enough. Whether the destination is reachable depends on which stamps the courier holds and which doors are already used. The [solver](https://github.com/aranlucas/elsewhere-by-post/blob/5ceba440bf1f98b3c5f876b2660f90def0619b9d/src/engine.ts) searches over all three, with a comment explaining that graph reachability alone cannot prove one legal journey exists.

Each level then stores an authored solution. The level file is modest about it: the solution is a witness, not a claim that it's the only one. The tests assert that the starting board fails, that the witness delivers, and that sixty seeded shuffles of every level can still be solved. The same engine checks the maps people build in the mapmaker.

Lanternwake does this with time. You walk onto a pad and rewind, and an echo of you repeats the walk and waits where you stopped. The echo replays positions, not button presses, so nothing you do later can invalidate it. That one choice removes paradoxes from the design. Every room's solution sits in the level data, and the tests run it through the simulation and again through the real controls.

[Pocket Park](https://github.com/aranlucas/pocket-park) is a physics puzzle: choose an angle and a push, launch once, collect three rings, and come to rest in a bowl. Its levels are solvable by construction. The rings are [placed on the path](https://github.com/aranlucas/pocket-park/blob/ede288277db92f3380bc6c1144453a12c7cf71de/src/parks.ts) that a reference launch takes through the same simulation the player uses. The dotted preview calls that simulation too, at a fixed 120 steps a second, so the preview can't disagree with the launch. A test checks that identical controls produce identical trajectories.

## A saved game is untrusted input

A save file is something a player can edit. These games validate it like any other outside data, and two of them go further than checking its shape.

Lanternwake re-simulates every saved path and rejects a save whose result disagrees with the rules. A save can't claim a win that the moves in it don't produce.

Spoonworld generates its bowl from a seed. On load it regenerates the terrain from the saved seed and rejects a world that doesn't match. Undo restores the whole world, and the design notes give the reason: comparisons between experiments should be fair. A hidden tab pauses the ecology, so it doesn't grow while you're away and spoil what you were comparing.

## Choosing where to trust the client

[Delivery Dash](https://github.com/aranlucas/delivery-dash) is the multiplayer one. Up to eight drivers share a room and race deliveries through a seeded city, with client and server generating the same streets from one seed.

Here the call goes the other way. Movement is client-authoritative, and the README says the server's proximity checks don't validate driving physics. The server owns who is in the room, the mode, progress, and deadlines. It does check what's cheap to check. A delivery only counts within a radius of the target, and a [comment in the room code](https://github.com/aranlucas/delivery-dash/blob/26aeba584db8e0fb052755a170568887177bb820/src/worker/room-core.ts) records one such rule: never let a car score a ground-level target from an elevated deck or while airborne.

The single-player games distrust their own save files, and this one trusts every driver's position. What matters is that the README says so.

## One outside the browser

[Starling](https://github.com/aranlucas/starling-orbital-salvage) is a Godot arcade game about recovering cargo and banking it before a clock runs out. It keeps the same separation as the web games: one script holds the rules and progression, independent of rendering and input. On the day of its first build it was rebuilt again, from a 2D simulation with a 3D presentation into free flight in 3D, with the design note naming readability in 3D as the main risk.

## What the tests can't say

All of this covers the first way a puzzle fails. A replayed witness proves a level can be finished. It doesn't prove anyone wants to finish it.

The repositories are honest about that gap. Lanternwake's README says its browser tests target one engine, that physical touch devices weren't tested, and that it hasn't had a full screen-reader audit. Elsewhere's roadmap has an experiment still open: ask someone to send an exported map to a friend and watch what happens. None of the repositories records a playtest with another person.

That's the work the answer key doesn't do. It tells me the level has a solution, and I still have to watch someone look for it.

_Written December 1, 2026. Implementation links reference the source revisions I reviewed that day._
