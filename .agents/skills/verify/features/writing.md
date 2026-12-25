# Writing

`/blog` lists every post, with search and topics. A post that is read to the end is added to the reader's receipt.

## Sub-features

- Search, no match, and an unknown post
- Reading a post to the end, and the receipt
- RSS feed, sitemap and `llms.txt`

## How to get to it (user POV)

"Writing" in the menu. The receipt is linked at the bottom of every page.

## Driving it with Playwright

Preconditions: baseline.

```sh
find_posts() { drive "await page.goto(url + '/blog'); await page.waitForLoadState('networkidle'); await page.getByLabel('Search writing').fill('$1'); const results = page.getByRole('region', { name: 'Search results' }); await results.waitFor(); return [await results.locator('a[href^=\"/blog/\"]').count(), (await results.innerText()).includes('No posts matched')]"; }
want 'search' '[4,false]' "$(find_posts Kroger)"
want 'no match' '[0,true]' "$(find_posts zzzxq)"
want 'topic' '[2,true]' "$(drive 'await page.goto(url + "/blog"); await page.waitForLoadState("networkidle"); await page.getByRole("button", { name: "Travel", exact: true }).click(); const posts = page.getByRole("main").locator("a[href^=\"/blog/\"]"); return [await posts.count(), (await posts.allInnerTexts()).join().includes("A website for every adventure")]')"
want 'unknown post' '404' "$(web -o /dev/null -w '%{http_code}' "$URL/blog/no-such-post")"
```

Read a post to the end. It must then be on the receipt, also after a reload.

```sh
want 'empty receipt' 'true' "$(drive 'await page.goto(url + "/receipt"); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.getByText("Nothing rung up yet").waitFor(); return true')"
want 'opened, not read' '0' "$(drive 'await page.goto(url + "/blog/a-website-for-every-adventure"); await page.waitForLoadState("networkidle"); return page.getByText("On your receipt").count()')"
drive 'for (let y = 0; y < 40; y++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(50); }' > /dev/null
RECEIPT=$(drive 'await page.goto(url + "/receipt"); await page.reload(); await page.waitForLoadState("networkidle"); return (await page.getByRole("main").innerText()).replace(/\s+/g, " ")'); echo "$RECEIPT"
has 'post on the receipt' 'A website for every adventure' "${RECEIPT%%Still on the shelf*}"
shot receipt true
```

The feed, the sitemap and `llms.txt` must have every published post and no draft:

```sh
listed() { while read -r post; do grep -qE "/blog/$(basename "$post" .md)([^a-z0-9-]|\$)" "$EVIDENCE/$1" && echo yes; done | grep -c yes; }
for list in feed.xml sitemap.xml llms.txt; do
  web "$URL/$list" > "$EVIDENCE/$list"
  want "$list" '10 published, 0 drafts' "$(grep -L '^draft: true' "$REPO"/_posts/*.md | listed "$list") published, $(grep -l '^draft: true' "$REPO"/_posts/*.md | listed "$list") drafts"
done
```

## Gotchas

- A new post changes the count 10, and maybe 4. Search leaves drafts out too.
