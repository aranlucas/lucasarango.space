# Pages

The home page, the projects, the résumé and the 404 page.

## Sub-features

- Project pages, linked from the home page
- Résumé from the résumé API
- Phone and desktop width on every kind of page

## How to get to it (user POV)

`/`, then a project under "Things I'm building", or "Resume" in the menu.

## Driving it with Playwright

Preconditions: baseline.

```sh
want 'projects' '["/projects/grocery-shopping-mcp","/projects/system-design-companion","/projects/lucas-plugins","/projects/roomform"]' "$(drive 'await page.goto(url); return [...new Set(await page.locator("main a[href^=\"/projects/\"]").evaluateAll(links => links.map(link => link.getAttribute("href"))))]')"
want 'open a project' '/projects/roomform Roomform' "$(drive 'await page.locator("main a[href=\"/projects/roomform\"]").first().click(); await page.waitForURL("**/projects/roomform"); return new URL(page.url()).pathname + " " + await page.getByRole("heading", { level: 1 }).innerText()')"
has 'project text' 'measure the room before buying anything' "$(drive 'return (await page.getByRole("article").innerText()).replace(/\s+/g, " ")')"
RESUME=$(drive 'await page.goto(url + "/resume"); return (await page.getByRole("main").innerText()).replace(/\s+/g, " ")')
has 'role from the API' 'Built reliable software.' "$RESUME"
has 'degree' 'BS, Computer Science, Seattle' "$RESUME"
```

Each page at 390 and 1280 px: the right status, nothing wider than the window, and no error in the page. The two `/_vercel/` scripts exist only on Vercel, so their 404s are left out. Open the pictures.

```sh
drive 'page.removeAllListeners("console"); page.seen = []; page.on("console", m => m.type() === "error" && !m.location().url.includes("/_vercel/") && page.seen.push(m.text())); page.on("pageerror", e => page.seen.push(String(e)))' > /dev/null
page_at() { drive "page.seen.length = 0; await page.setViewportSize({ width: $2, height: 844 }); const answer = await page.goto(url + '/$1'); await page.waitForLoadState('networkidle'); return [answer.status(), await page.evaluate(() => Math.max(innerWidth, document.documentElement.scrollWidth)), await page.getByRole('heading', { level: 1 }).first().isVisible(), page.seen]"; }
for slug in '' blog resume receipt projects/roomform blog/a-website-for-every-adventure; do for width in 390 1280; do
  want "/$slug at $width" "[200,$width,true,[]]" "$(page_at "$slug" "$width")"
  shot "page-$(echo "$slug" | tr / -)-$width" true
done; done
want 'unknown page' '[404,"Nothing at this address"]' "$(drive 'const answer = await page.goto(url + "/no-such-page"); return [answer.status(), (await page.getByRole("heading", { level: 1 }).innerText()).replace(/\s+/g, " ")]')"
```

## Gotchas

- The résumé here is `test/fixtures/resume`, not the real one. The build reads it, so a change to it needs a new Launch.
