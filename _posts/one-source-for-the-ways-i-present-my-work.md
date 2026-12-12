---
title: One source for the ways I present my work
date: 2026-09-24
summary: A résumé, a CV, a website, and a chat interface need different
  presentations. A private JSON source, redacted public API, and shared
  renderer keep the facts connected without exposing every field.
draft: false
---

When did I start at Amazon?

In May 2014, I joined as an intern and integrated Kindle Unlimited books into Goodreads. In July 2015, I came back full time to build software for people investigating money laundering and identity theft.

Both dates are in my résumé. Depending on where you read it, you might only see one of them.

## What fits on one page

My application PDF gives the full-time job its own entry. At the bottom of the experience section, my Amazon and BlackBerry internships share a line under “Earlier Experience.” The dates on that line are 2013–2014. You can tell what I did at each company. You can't tell when I started at Amazon.

On [the résumé page](/resume#experience), each internship gets its own year. In [Career Dig](/game), you can dig up the Goodreads internship before you find the investigations work, or the other way around. Each find has to make sense on its own.

I keep a separate record for each job in a private `resume.json` file. The game [turns each role into a discovery](https://github.com/aranlucas/lucasarango.space/blob/5e6a9f9f56b3179bed545c3bd2d60cbf87164c45/src/app/game/hunt.ts#L12-L35). The only place I need to combine the internships is in the code that lays out a sheet of paper.

## When “Earlier Experience” is your current job

I missed something when I first put that layout rule in [Resume Template](https://github.com/aranlucas/resume-template), the LaTeX renderer I share across résumés and CVs. Both of my internships were over. I could pick out the jobs whose titles ended in `Intern`, take the earliest start year and the latest end year, and print the range.

Try that with someone applying for their first full-time job while they're still interning. There's no end date. The old code tried to take the first four characters of a missing value and crashed. Even if it had printed “Present,” it would have filed the person's current job under “Earlier Experience.”

[The fix](https://github.com/aranlucas/resume-template/commit/15ed7749d82b1e3310fbfac7582852b2f896f115) was to require both dates before grouping an internship. There's a [test for both document formats](https://github.com/aranlucas/resume-template/blob/473f778bd47c9afc22863ec186d0a63b53a643dc/test/render.test.mjs#L29-L40) that looks for an Engineering Intern with a date range of “Sep 2026 – Present.” I like that test because my own résumé could pass every time and never catch the bug.

## What the assistant gets to read

Try asking this site's assistant, “What did Lucas work on at Amazon in 2014?” To answer that, it needs the dates I cut for space.

My phone number and email address go on the PDF I send with an application. The build removes those fields from the public [JSON](https://resume-api.aranlucas.workers.dev/resume.json) and [Markdown](https://resume-api.aranlucas.workers.dev/resume.md). It also scans both finished files for contact details. Deleting a phone field wouldn't catch a number I accidentally pasted into a bullet.

The résumé is short enough to put the whole public Markdown file in [the assistant's instructions](https://github.com/aranlucas/lucasarango.space/blob/5e6a9f9f56b3179bed545c3bd2d60cbf87164c45/src/lib/ai/prompts.ts#L8-L24). That gives it both Amazon dates up front. If you want to know how my grocery software decides whether “cream” means whipping cream or sour cream, it can look up [the post where I walked through that example](/blog/from-meal-ideas-to-a-grocery-cart).

## One more line

While updating this post, I put the full title of [the Ask DoorDash article I wrote with Fabio Flores](https://careersatdoordash.com/blog/building-ask-doordash-part-four-a-platform-for-building_and_evolving_agents/) on my résumé. The PDF came out two pages long. The entire second page was my writing section.

I kept the title. Further up the page, a bullet about DashMart's test framework ended with two words on a line by themselves.

“blocked regressions.”

I shortened the setup, kept those two words, and got the whole résumé back on one page.

_Updated December 11, 2026._
