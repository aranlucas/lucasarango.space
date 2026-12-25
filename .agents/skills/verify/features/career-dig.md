# Career Dig

A small 3D game at `/game`. A miner digs up parts of the résumé on an island.

## Sub-features

- Moving and digging with the keyboard and with buttons
- Hints that lead to a find, and the journal
- Phone and desktop width

## How to get to it (user POV)

"Play Career Dig" at the bottom of every page and on the résumé. The old address `/forest` leads there too.

## Driving it with Playwright

Preconditions: baseline. `says` waits for a text in the status line, which only screen readers get.

```sh
says='const says = text => page.waitForFunction(text => document.querySelector("[role=status]").textContent.includes(text), text);'
drive 'await page.emulateMedia({ reducedMotion: "reduce" }); await page.setViewportSize({ width: 390, height: 844 })' > /dev/null
want 'old address' '/game Square D3.' "$(drive 'await page.goto(url + "/forest"); await page.locator("canvas").waitFor(); await page.getByText("Preparing the island").waitFor({ state: "detached" }); return new URL(page.url()).pathname + " " + (await page.getByRole("status").innerText()).split("\n")[0]')"
want 'keyboard' 'Square E3. Already dug.' "$(drive "$says"' await page.keyboard.press("ArrowRight"); await says("Square E3"); await page.keyboard.press("Space"); await says("Already dug"); return (await page.getByRole("status").innerText()).split("\n")[0]')"
```

Follow the hint with the buttons and dig. The find must open, and the journal must count it.

```sh
FOUND=$(drive "$says"' const status = page.getByRole("status"); const text = await status.innerText(); const left = Number(/(\d+) to find/.exec(text)[1]); for (const [, count, way] of text.matchAll(/(\d+) (left|right|up|down)/g)) for (let i = 0; i < Number(count); i++) await page.getByRole("button", { name: "Move " + way }).click(); await says("Dig here"); await page.getByRole("button", { name: /^Dig/ }).click(); const dialog = page.getByRole("dialog"); const name = await dialog.getByRole("heading").innerText(); await dialog.getByRole("button", { name: "Journal" }).click(); await dialog.getByText("1 of 3 discoveries", { exact: true }).waitFor(); return [left, name.length > 0, (await dialog.innerText()).includes(name)]')
want 'find and journal' '[3,true,true]' "$FOUND"
shot game-journal
```

The island must be drawn, at both widths: without the island, the middle of the page is plain sky. Open the pictures: an island with a miner.

```sh
island() { drive "await page.setViewportSize({ width: $1, height: 844 }); await page.goto(url + '/game'); await page.locator('canvas').waitFor(); await page.getByText('Preparing the island').waitFor({ state: 'detached' }); let middle = ''; for (let i = 0; i < 20 && middle.length < 10000; i++) middle = await page.screenshot({ clip: { x: $1 / 2 - 100, y: 322, width: 200, height: 200 } }); return [await page.evaluate(() => Math.max(innerWidth, document.documentElement.scrollWidth)), middle.length > 10000]"; }
for width in 390 1280; do
  want "island at $width" "[$width,true]" "$(island "$width")"
  shot "game-$width"
done
drive 'await page.emulateMedia({ reducedMotion: null })' > /dev/null
```

## Gotchas

- The number of finds comes from the résumé. The fixture has 3.
- Finds are placed on the island by the app, so read the hint instead of a fixed route.
