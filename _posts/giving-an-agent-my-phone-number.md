---
title: Giving an agent my phone number
date: 2026-12-01
summary: A text can't be unsent and a call rings a real phone. Building agent tools around my own phone line meant refusing to retry unclear results, deciding which caller is allowed to dial, and placing 28 test calls to learn how a voice agent should say hello.
topics: [agents, mcp]
draft: true
---

Most tools I give an agent are forgiving. A product search can run twice. A grocery list can be rebuilt. If the agent misreads a result, I correct it and nothing outside the conversation has changed.

A phone line is different. A text message reaches someone and stays sent. A call rings an actual phone in an actual pocket. I've been building tools around my own T-Mobile DIGITS number, and most of the engineering turned out to be about that difference.

The project is unofficial and isn't affiliated with T-Mobile. Its repositories are private. A gateway exposes one phone line as MCP tools, a REST API, and events. A shared app for web, iOS, and Android handles messaging and live calls, and a desktop shell embeds the web build. An agent can send and read texts, look up contacts, and place a call in which a realtime voice model carries out a task I wrote down.

## Tell every client what is at stake

The gateway sends standing instructions to any client that connects. They start with the fact that matters: texts and calls reach real people and cannot be undone. Send, call, or mark a conversation read only when the user asked for it. Before the first message or call to someone the user named, resolve the exact number from contacts, and never guess one. When a tool fails with a sign-in error, check the server's status and tell the user what to fix instead of retrying.

Instructions are advice, so the tools carry the same message in a form clients can act on. Every tool that reaches a third party is marked destructive.

## An unclear result isn't a reason to try again

The usual response to a timeout is to retry. Here a retry can mean a second call to the same person, or the same text twice.

So the call path dials once. A failed or ambiguous response from the carrier is never replayed. If the server restarts while calls are in flight, the saved ones become failed or outcome-unknown, and they're never resumed or redialed.

The agent gets a way to retry safely instead. Placing a call accepts an idempotency key, and repeating the request with the same key returns the same call. The tool description says what to do without one: after an unclear result, don't retry.

Texting has the same shape. A send is `pending`, `accepted`, `failed`, or `unknown`, and the client documentation says that an accepted send is not a delivery receipt. When a send is uncertain, the caller asks for its status or repeats it with the same key.

## Decide who is allowed to dial

MCP lets a tool be visible to the model, to an interactive app view, or to both. I use that as a boundary.

Only the model can see the tool that places a call, which means a button in an app view can never dial. The reverse holds for the tools that let me answer the agent's question mid-call or take the call over myself. Those are visible to the app and hidden from the model.

Inside a call, the voice agent has a short list of its own tools. It can end the call, report a finding, request a handoff to my phone, or ask me a question. The server gives me 60 seconds to answer.

## Twenty-eight calls to my own phone

In late October I ran one session of 28 outbound calls from the bridge to my own phone. I answered, ignored, interrupted, or hung up as each test needed. All 28 cleaned up properly, which was the first thing I wanted to know, because an earlier bug had left the line locked after a recipient hung up.

The second thing was turn-taking. The agent greets at pickup. The person answering says "hello?" at the same moment. The voice model heard that as an interruption and restarted its introduction, in five of the first six answered calls.

I tried the fixes that seemed reasonable. Waiting a moment before greeting moved the collision: the recipient said a second "hello?" during the pause. Lowering the model's sensitivity to speech and telling it never to restart still produced restarts in two of three calls. Listening locally for the first hello didn't help either.

What worked was making the opening turn half-duplex, so the agent finishes its first sentence before it listens. Restarts went to zero in four calls.

Goodbyes needed their own rule. Speech during the goodbye used to cancel the hangup, and then the model would say goodbye again without ending the call. Now a "wait, one more thing" after the goodbye begins gets an answer, and the model ends the call in the same turn as any later goodbye.

Transcription had a failure I didn't expect. Without a language hint, 8 of 19 answered calls had a short reply transcribed as a fragment of another language, and the model then answered words nobody said. A hint for US English brought that to one in four, and that one was probably Spanish spoken near the phone.

This was one account, one recipient phone, and temporary variants. It's a record of what I observed that day and nothing broader.

## Keep the carrier credential somewhere else

The gateway doesn't keep the credential that can renew access to my line. A [shared sign-in service](/blog/one-sign-in-for-my-side-projects) holds it. The gateway loads a short-lived access token into memory and asks for a new one through that service when it expires. Its own storage keeps message and call history, and no carrier session.

## What isn't established

The shared app's verification notes are specific about the gaps. Audio on the iOS simulator failed during setup on my machine, so a complete iOS call remains unverified. The app's own test passes made no real carrier calls or texts. Letting the agent screen inbound calls is off by default and hasn't been verified live.

Consent is the part I won't paper over. Call history is kept by default, recordings are opt-in, and both are pruned after 30 days. The call documentation says that telling someone they're talking to an AI is not the same as getting consent to record them.

The roadmap puts delegated calls last. Ahead of them are signing in without copying a key, sending a first message, knowing when a reply arrives, and answering a real call from the shared app. The agent that makes phone calls is the part that demos well. The roadmap's first user is someone who wants their existing number on a phone or desktop without managing tokens, and none of its targets have been measured yet.
