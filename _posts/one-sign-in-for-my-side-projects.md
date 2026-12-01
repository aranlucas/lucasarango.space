---
title: One sign-in for my side projects
date: 2026-12-01
summary: Each hosted project used to manage its own accounts and provider secrets. One shared service now signs people in and keeps the Kroger, Garmin, and phone-line credentials, so the apps never hold a refresh token. Moving to it had costs I had to state.
draft: true
---

Every hosted side project eventually needs to know who is using it. Several of mine also act on someone's account elsewhere: a Kroger cart, a Garmin calendar, a phone line.

Each project used to solve that alone. The grocery server had its own Kroger OAuth app. The system design whiteboard signed people in with GitHub. The first version of my Garmin connector asked for a pasted API key. Every new project meant another client secret to store and another place for a refresh token to rot.

In October I put one service in front of all of them. It's a Better Auth deployment on a Cloudflare Worker with a D1 database, and its repository is private. It does two jobs. It's the identity provider the apps sign in with, and it's the only place that keeps credentials for the outside services they use. Today it links Kroger, Garmin, my DIGITS phone line, Linear, Notion, Dropbox, and Figma, alongside sign-in by password, Google, or GitHub.

## Signing in and granting access are different things

An app that just needs to know who you are uses standard OpenID Connect and keeps its own session. The whiteboard, [Roomform](/blog/building-roomform-from-photos-to-a-design), and a training app for two people all work that way.

An MCP server is a different kind of client. It's a resource server: it accepts a token that names it as the audience and carries a scope such as `garmin:access`. A token that only proves identity can't be used to read someone's Garmin data.

The third relationship is the one that removed the most code. When the [grocery server](https://github.com/aranlucas/grocery-shopping-mcp) needs to call Kroger, it asks the sign-in service for a current Kroger token over a private Worker binding. Its integration notes put the result plainly: it stores no credentials and caches no token. Refresh tokens stay in one place, and an access token exists only for the length of a request. The [Garmin connector](https://github.com/aranlucas/garmin-mcp) does the same through its own binding.

## A refresh needs exactly one owner

Kroger, Garmin, and the phone carrier all rotate refresh tokens: using one invalidates it and returns the next. If two requests refresh at the same moment, one of them ends up holding a dead token, and the account quietly disconnects.

A Worker runs in many isolates, so an in-memory lock doesn't help. Refreshes go through Durable Object brokers that serialize them, and conditional database writes guard against a relink happening mid-refresh.

A smaller decision sits beside that one. When a broker fails, it returns the failure as a value instead of throwing. A thrown error loses its type crossing the Durable Object boundary. A returned value keeps its failure kind, so the caller can tell "the user disconnected" from "the provider is down" and answer with the right status.

Downstream services depend on that distinction. The Garmin connector treats an empty answer from the sign-in service as a possible outage, never as proof that the user withdrew access. It denies the request and keeps the stored history. Only an explicit disconnect deletes anything.

## One carrier wouldn't talk to Cloudflare

The phone line was the awkward integration. In November I found that opening a fresh carrier session failed from Cloudflare with a server error, while the same credentials opened it from Node. The carrier didn't say whether the cause was IP policy, routing, or transport, and I still don't know.

So that one step runs on the Node gateway that handles calls and messages. The sign-in service keeps custody of the credential, refresh, number selection, and registration. To open a session it calls the gateway with a token that lasts 60 seconds and is valid only for that exact endpoint.

I wrote the reason down next to the code, along with an instruction to keep the boundary unless new evidence justifies changing it. An arrangement like that looks like an accident to the next person who reads it, and that person is usually me.

## Signing out should end things

The OAuth plugin's default was to keep issued tokens when their sign-in session was deleted, with the session reference set to null. A refresh after sign-out then produced tokens that couldn't be tied to any sign-in.

Tokens now delete with their session. It's a small schema override, and a test fails if regenerating the schema drops it.

## What moving cost

Centralizing identity changed who everyone is. The grocery server used to key its records by Kroger account, and those records weren't migrated to the new identities. Whiteboard libraries owned by the old GitHub sign-in are separate from the new accounts. Existing Garmin connections had to be removed and connected again.

Merging accounts by matching email addresses would have hidden all of that. I decided against it everywhere. A matching email isn't proof that two accounts belong to the same person, and a wrong merge gives someone else's data to a stranger.

The service has limits of its own. It has no mail delivery configured, so password recovery can't be relied on. Access tokens generally last 15 minutes and resource servers verify them locally, which means revoking access isn't instant. And one deployment now sits in front of everything. When it's unavailable, so is sign-in for every project that depends on it.

The roadmap's test for the design is that another product can integrate without copying a service secret or building its own token broker. About ten clients do that now, counting the grocery, Garmin, and repository-health servers, the phone gateway and its apps, and the web apps that only need sign-in.
