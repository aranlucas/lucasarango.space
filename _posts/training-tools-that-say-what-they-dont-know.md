---
title: Training tools that say what they don't know
date: 2026-12-01
summary: A Garmin connector, a planner for two people, an offline lifting log, and an attempt to merge them into one product. The common problem was keeping missing data from looking like a measurement, and keeping a merged repository from looking like a shipped one.
topics: [mcp]
draft: true
---

Fitness data arrives with holes in it. The watch wasn't worn, a sync didn't happen, a category wasn't shared. An assistant reading that data will fill the holes if I let it, and a confident summary of a week I only half recorded is worse than no summary.

Four of my projects deal with training. They were built separately, and the thing they have in common is how much of their design is about saying what isn't known.

## A connector that reports coverage

[Garmin MCP](https://github.com/aranlucas/garmin-mcp) lets an assistant read Garmin health and activity data and put workouts on a Garmin calendar. It began in October as a wrapper around Garmin's Personal API. Two days later I moved it to the official Health, Activity, and Training APIs behind my [shared sign-in service](/blog/one-sign-in-for-my-side-projects), so the connector never holds a Garmin credential.

The official APIs push data. Garmin delivers summaries to a webhook after a person authorizes sharing and syncs a device. There's no historical backfill at my access tier, so the connector only knows what it has been sent.

That shapes every response. A day's data is split into categories, and each one reports `available`, `not_received`, or `permission_denied`. The README states the rule plainly: empty results mean no received records, not zero activity.

The weekly tool goes further. It returns a coverage matrix of how many records arrived per category per day, and it lists the dates that have no daily summary. A category the person declined to share reports no counts at all, so withheld data reveals nothing. The documentation calls it [a coverage report, not a score](https://github.com/aranlucas/garmin-mcp/blob/fb1b9e6e3572aa59fbb47d6ff936213507461858/README.md). It calculates no totals, trends, or recovery values.

Strength sets decoded from activity files follow the same rule. A missing value stays null, a recorded zero stays zero, and rest is never inferred from the gaps between sets.

## Writing to a watch is a different kind of tool

Reading is safe to repeat. Creating a workout or scheduling it isn't, so those tools ask for approval of the details and dates, and the instructions say not to repeat an ambiguous write. A successful schedule call also doesn't confirm that the workout reached the watch.

The tests stay away from the real account for a reason. An early live test created and deleted workouts to check the whole lifecycle. The deleted fixtures left broken cards on the Garmin Connect home page, so I removed the test. Writes are now tested against mocked responses, and the live check of the Training API only reads.

Its verification notes list what remains unproven with real hardware: a delivery that originated at Garmin, a workout arriving on a physical watch, and a token refresh near expiry.

## Two people, one calendar

Fitpartner is a private chat app for two people who want to train together. Each person signs in and links their own Garmin account, and an agent can read both to suggest a session.

The data model takes "two" literally. There are two permanent slots, the database enforces a maximum of two members, and the second person joins through a single-use invitation that expires in a day. The slots have stable names so that "you" doesn't switch identity depending on who is signed in.

The agent's reach is narrow on purpose. It gets seven read-only Garmin tools per person. It can't write to Garmin or delete data. It can schedule, move, or cancel a shared session, and each of those needs an approval that states the exact session.

It also declines to guess the one thing the data can't tell it. Activity history shows when someone trained. It doesn't show when they're free, so the agent asks for preferred time windows.

The README is direct about what hasn't happened: a completed Garmin sign-in, real model responses, and production event delivery all still need the live services.

## A log that needs no account

Fivefold is an offline 5×5 lifting log for Android, kept in a private repository. It has no account, backend, or analytics.

Its progression rule is short enough to state. Complete every rep and the lift goes up by its increment. Miss reps on a fully attempted workout and the weight repeats. After three such misses it drops by ten percent, rounded down to a loadable weight and never below the bar. A skipped set is different from a failed one: zero reps is an attempt, an empty set means it wasn't tried, and a skip doesn't count as a miss.

One bug explains where its tests run. A caption once rendered as empty on a release build after every Node test had passed, because a native text control silently dropped a child it didn't support. The suite that matters for that kind of bug runs against the installed app.

## Three repositories, one product, no rollout

[Set & Signal](https://github.com/aranlucas/set-and-signal) is a self-hostable workout planner and log. It's a continuation of the openGym project, and it keeps that project's storage and protocol names so existing installations keep working.

In late October I combined it with Fivefold and Garmin MCP in [one repository](https://github.com/aranlucas/set-and-signal-unified). The plan is a single product: plan on the web, log on the phone or follow the workout on a watch, and see the recorded result beside the plan. Its product notes insist on the same honesty as the connector. Planned sets never stand in for missing watch measurements, and a phone recording and a watch recording of the same session are linked and counted once.

The merged code exists, and its verification notes record passing Android, web, and Worker suites. The rollout hasn't happened. The repository says that deployment and validation with a real account and watch remain, and that no workout has been sent to a live Garmin account. Application deployments are unchanged, and the original projects have kept receiving the same fixes in parallel.

I'm leaving that visible because it's the same mistake in another form. A week with no data isn't a rest week, and a repository where everything is integrated isn't a product anyone has trained with. Both look finished from a distance.
