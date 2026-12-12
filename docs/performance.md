# Loading performance

## Decisions to keep

- Articles render complete HTML without a loading boundary, which avoids a skeleton-to-content layout shift. `partialPrefetching: false` in [next.config.ts](../next.config.ts) keeps standard static prefetch. Next's documentation says this opt-out goes away in the next major version; keep the no-JavaScript article test in [loading.e2e.ts](../test/e2e/loading.e2e.ts) when migrating.
- WebMCP tools load only in browsers that expose `document.modelContext`. The loader keeps polling for ten seconds so a late-injected browser extension still gets the tools.
- The Ask transcript, chat-only CSS and the Career Dig scene load on demand.
- The reading receipt's code and its Zod Mini schema load when a reader reaches the foot of an article or opens `/receipt`. Imported from an article's first script, the schema added 23 KB compressed and broke the home-page budget; full Zod is 37 KB.

[loading.e2e.ts](../test/e2e/loading.e2e.ts) guards these: a compressed JavaScript budget of 185 KB on the home page, readable articles before JavaScript runs, and lazy chat styles that still have the theme values they need.

[Font provenance](../src/app/fonts/README.md) records the Martian Mono subset's license, hashes and reproduction commands.

## Measuring

Use Lighthouse's default mobile profile against a local production build. Run each route three times and compare medians, not the best run; see [Lighthouse's variability guidance](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring).

```bash
pnpm build
pnpm start --hostname 127.0.0.1 --port 3015
# In another terminal:
pnpm dlx lighthouse@13.6.0 http://127.0.0.1:3015/ --chrome-flags='--headless' --only-categories=performance --output=json --output-path=/tmp/performance-home-1.json --quiet
```

A local run does not measure production CDN latency, analytics overhead or AI-provider response time.
