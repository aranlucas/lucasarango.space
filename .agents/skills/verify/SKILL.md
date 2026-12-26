---
name: verify
description: Verify lucasarango.space by driving the production build with résumé fixtures and a loopback model. Ask a question, search the writing, open projects and the résumé, play Career Dig, and read the Markdown routes and WebMCP tools as an agent. Use before shipping a change to src/, _posts/ or next.config.ts; skip for docs-only or test-only changes.
---

# Verify lucasarango.space

`pnpm ci:local` covers the suites, and its browser tests fake `/api/chat`. This also drives the real Ask agent, with a tool call, against a stand-in model. No secrets. Needs Node, pnpm, `jq` and Google Chrome.

Run everything from the repository root in one zsh or bash shell. macOS's own bash (3.2) loses parts of a long paste: there, copy a block and run `eval "$(pbpaste)"`.

## Launch

The run builds a copy of your working tree, without ignored files and `.env*`, in a clean environment with a temporary home folder. The checkout, your pnpm store and your settings stay untouched, and two runs can go side by side. The server runs through portless with a private proxy. `test/fixtures/standin.ts` is both the résumé API and the model, on a free loopback port. The browser can reach nothing but this site.

```sh
REPO=$(pwd -P) NAME=verify.lucasarango-space APP= URL= CHECKED= STANDIN=
identity() { [ -n "$RUN" ] && [ -n "$REPO" ] && [ -n "$EVIDENCE" ] && [ ! -L "$RUN" ] && [ ! -L "$EVIDENCE" ] && ls -di "$RUN/." "$REPO/." "$EVIDENCE/." "$RUN/procs"; }
owned() { [ -f "$RUN/.verify-run" ] && [ ! -L "$RUN/.verify-run" ] && [ -f "$RUN/procs" ] && [ ! -L "$RUN/procs" ] && id_now=$(identity) && [ -n "$id_now" ] && marker=$(cat "$RUN/.verify-run") && [ "$id_now" = "$marker" ]; }
RUN=$(mktemp -d) && [ -n "$RUN" ] && [ ! -L "$RUN" ] && RUN=$(cd "$RUN" && pwd -P) || RUN=
EVIDENCE=${VERIFY_EVIDENCE:-$(mktemp -d)} && [ ! -L "$EVIDENCE" ] && mkdir -p "$EVIDENCE" && EVIDENCE=$(cd "$EVIDENCE" && pwd -P) || EVIDENCE=
case "$EVIDENCE/" in "$RUN/"*) RUN= ;; esac
[ -n "$RUN" ] && [ -n "$EVIDENCE" ] && printf '%s\n' "$RUN" > "$RUN/procs" && identity > "$RUN/.verify-run" || RUN=
COPY=$RUN/app
ISO=(env -i PATH="$PATH" HOME="$RUN/home" TMPDIR="${TMPDIR:-/tmp}" LANG=en_US.UTF-8 CI=1 HUSKY=0 NEXT_TELEMETRY_DISABLED=1 PORTLESS_STATE_DIR="$RUN/portless" PORTLESS_HTTPS=0 PORTLESS_SYNC_HOSTS=0)
iso() { "${ISO[@]}" "$@" < /dev/null; }
proxy() { iso "$COPY/node_modules/.bin/portless" "$@"; }
sources() { (cd "$REPO" && comm -23 <(git -c core.quotePath=false ls-files -co --exclude-standard | sort -u) <(git -c core.quotePath=false ls-files -d | sort -u) | awk '/\.env\.(schema|example)$/ || !/(^|\/)\.env[^\/]*$/'); }
sums() { sources && sources | (cd "$1" && tr '\n' '\0' | xargs -0 shasum 2> /dev/null; true); }
freeport() { node -e 'const s=require("net").createServer().listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})'; }
kids() { local p; echo "$1"; for p in $(pgrep -P "$1"); do kids "$p"; done; }
stamp() { local rows; rows=$(LC_ALL=C TZ=UTC0 ps -o pid=,lstart= -p "$1") && [ -n "$rows" ] && echo "$rows"; }
standin() {
  (cd "$COPY" && exec "${ISO[@]}" node "$COPY/test/fixtures/standin.ts" "$RUN/standin.port") > "$EVIDENCE/standin.log" 2>&1 < /dev/null & STANDIN=$!
  stamp "$STANDIN" >> "$RUN/procs" || return 1
  for i in $(seq 50); do [ -s "$RUN/standin.port" ] && break; sleep 0.2; done
  [ -s "$RUN/standin.port" ] || return 1
  ISO+=(RESUME_API_URL="http://127.0.0.1:$(cat "$RUN/standin.port")" ZEROROUTER_BASE_URL="http://127.0.0.1:$(cat "$RUN/standin.port")/v1" ZEROROUTER_API_KEY=stub)
}
serve() { cd "$COPY" && exec "${ISO[@]}" node_modules/.bin/portless run --no-worktree --name "$NAME" node_modules/.bin/next start --hostname 127.0.0.1; }
launch() {
  owned && mkdir "$RUN/home" "$RUN/browser" "$COPY" || return 1
  sources | tar -C "$REPO" -cf "$RUN/copy.tar" -T - && tar -xf "$RUN/copy.tar" -C "$COPY" && sums "$COPY" > "$RUN/sums" || return 1
  (cd "$COPY" && iso pnpm install --frozen-lockfile && iso npm install --silent --prefix "$RUN/cli" @playwright/cli@0.1.27) > "$EVIDENCE/build.log" 2>&1 && standin || return 1
  (cd "$COPY" && iso pnpm build) >> "$EVIDENCE/build.log" 2>&1 || return 1
  port=$(freeport) && [ -n "$port" ] || return 1
  ISO+=(PORTLESS_PORT="$port")
  serve > "$EVIDENCE/app.log" 2>&1 < /dev/null & APP=$!
  stamp "$APP" >> "$RUN/procs" || return 1
  URL=$(proxy get "$NAME" --no-worktree) || return 1
  for i in $(seq 60); do
    stamp "$(kids "$APP" | paste -sd, -)" >> "$RUN/procs" || return 1
    curl -sf -m 10 -o /dev/null "$URL/" && return 0
    kill -0 "$APP" 2> /dev/null || return 1
    sleep 1
  done
  return 1
}
printf 'RUN=%q REPO=%q EVIDENCE=%q\n' "$RUN" "$REPO" "$EVIDENCE"; launch && echo "launch 0" || { echo "launch failed"; false; }
```

`launch 0` means something answers; Doctor proves that it is this build. If not, read `build.log` and `app.log` in `$EVIDENCE`, clean up and stop. After an edit: Clean up, then Launch again.

## Helpers

```sh
browser() { (cd "$RUN/browser" && iso "$RUN/cli/node_modules/.bin/playwright-cli" -s="${RUN##*.}" "$@"); }
checked() { [ -n "$CHECKED" ] || { echo "STOP: Doctor has not passed" >&2; return 1; }; }
web() { checked && curl -s -m 30 "$@"; }
drive() { local out; checked && { out=$(browser --raw run-code "async page => { const url = '$URL'; $1 }") || { echo "$out" >&2; return 1; }; } && printf '%s' "$out" | jq -r 'if type == "string" then . else tojson end'; }
want() { [ "$3" = "$2" ] && echo "ok $1: $3" || { echo "FAILED $1: got '$3', want '$2'"; return 1; }; }
has() { case $3 in *"$2"*) echo "ok $1: $2" ;; *) echo "FAILED $1: got '$3', want '$2' in it"; return 1 ;; esac; }
lacks() { case $3 in '' | *"$2"*) echo "FAILED $1: got '$3', want it without '$2'"; return 1 ;; *) echo "ok $1: no $2" ;; esac; }
shot() { drive "await page.screenshot({ path: '$RUN/browser/$1.png', fullPage: ${2:-false} })" > /dev/null && mv "$RUN/browser/$1.png" "$EVIDENCE/$1.png" && echo "$EVIDENCE/$1.png"; }
```

`drive` runs Playwright code, with the site's address in `url`, and prints what it returns. `want LABEL EXPECTED ACTUAL` and `has` or `lacks LABEL PART ACTUAL` print `ok` or `FAILED`. Any `FAILED` line is a finding.

## Doctor

```sh
FENCE='page.setDefaultTimeout(10000); await page.context().route(u => !u.hostname.endsWith(".localhost"), r => r.abort());'
RULES='--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE *.localhost, EXCLUDE 127.0.0.1'
checks() {
  printf '{"browser":{"browserName":"chromium","isolated":false,"userDataDir":"%s","launchOptions":{"channel":"chrome","args":["--enable-features=WebMCP,WebMCPTesting","%s"]}}}' "$RUN/profile" "$RULES" > "$RUN/browser.json" &&
    proxy doctor > "$EVIDENCE/portless.txt" && grep -q 'PID file points to the responding proxy' "$EVIDENCE/portless.txt" && echo "proxy is ours" &&
    routes=$(proxy list --json) && [ "$(echo "$routes" | jq -r '.routes[] | "\(.hostname) \(.pid)"')" = "$NAME.localhost $APP" ] && echo "route is ours" &&
    listeners=$(lsof -nP -a -p "$(kids "$APP" | paste -sd, -)" -iTCP -sTCP:LISTEN -Fn) && [ "$(echo "$listeners" | grep '^n' | sed 's/:.*//' | sort -u)" = n127.0.0.1 ] && echo "server is loopback only" &&
    [ -s "$RUN/sums" ] && [ "$(cat "$RUN/sums")" = "$(sums "$REPO")" ] && echo "build is current" &&
    curl -sf -m 10 "$URL/" > "$RUN/page.html" && [ -s "$COPY/.next/BUILD_ID" ] && grep -qF -- "$(cat "$COPY/.next/BUILD_ID")" "$RUN/page.html" && echo "page is this build" &&
    browser open about:blank --config "$RUN/browser.json" > /dev/null && browser run-code "async page => { $FENCE }" > /dev/null && browser goto "$URL/" > /dev/null &&
    [ "$(browser --raw eval '() => location.origin + " " + document.title')" = "\"$URL Lucas Arango\"" ] && echo "browser shows it"
}
doctor() { CHECKED=; owned && [ "$COPY" = "$RUN/app" ] && current=$(stamp "$APP") && [ -n "$current" ] && grep -Fxq "$current" "$RUN/procs" || return 1; checks > "$EVIDENCE/doctor.txt" 2>&1 && CHECKED=1; cat "$EVIDENCE/doctor.txt"; checked; }
doctor
```

Expect all six lines. The checks stop at the first that fails, and `web`, `drive` and `shot` refuse to run until all have passed.

## Drive

[features/README.md](features/README.md) lists each feature. Run the files your change touches, or all of them for a change to shared code, styles or the build.

## Clean up

In a new shell, first paste the `RUN=` line that Launch printed. The marker binds the paths and file IDs. Cleanup checks saved start times and working directories. A path in an argument or open log alone never proves ownership.

```sh
identity() { [ -n "$RUN" ] && [ -n "$REPO" ] && [ -n "$EVIDENCE" ] && [ ! -L "$RUN" ] && [ ! -L "$EVIDENCE" ] && ls -di "$RUN/." "$REPO/." "$EVIDENCE/." "$RUN/procs"; }
owned() { [ -f "$RUN/.verify-run" ] && [ ! -L "$RUN/.verify-run" ] && [ -f "$RUN/procs" ] && [ ! -L "$RUN/procs" ] && id_now=$(identity) && [ -n "$id_now" ] && marker=$(cat "$RUN/.verify-run") && [ "$id_now" = "$marker" ]; }
inspect() {
  LC_ALL=C TZ=UTC0 node - "$RUN" "$EVIDENCE" "$1" <<'JS'
const [run, evidence, signal] = process.argv.slice(2)
const read = file => require("fs").readFileSync(run + "/" + file, "utf8").trim()
const list = (cmd, ...args) => {
  const result = require("child_process").spawnSync(cmd, args, {encoding:"utf8", maxBuffer:32e6})
  check(result.status === 0 && result.stdout.trim())
  return result.stdout.trimEnd().split("\n")
}
const check = ok => { if (ok) return; console.error("Incomplete inspection or unknown process. Keep the run."); process.exit(1) }
const [header,...rows] = read("procs").split("\n")
const saved = new Set(rows.map(s => s.trim().replace(/\s+/g," "))), ps = new Map(), cwd = new Map(), seen = new Set(), ours = []
check(header === run)
for (const line of list("ps", "-axww", "-o", "pid=,lstart=,stat=,command=")) {
  const [p,a,b,c,d,e,state,...args] = line.trim().split(/\s+/)
  check(/^\d+$/.test(p) && state && args.length)
  ps.set(+p, {stamp:[p,a,b,c,d,e].join(" "), state, cmd:args.join(" ")})
  if (args.join(" ").includes(run+"/")) seen.add(+p)
}
let pid, fd, pending = 0
for (const line of list("lsof", "-nP", "-u", String(process.getuid()), "-Fpfn")) {
  if (line.startsWith("p")) pid = +line.slice(1)
  if (line.startsWith("f")) fd = line.slice(1)
  if (line[0] !== "n") continue
  const file = line.slice(1)
  if (fd === "cwd") cwd.set(pid, file)
  if ((file+"/").startsWith(run+"/") || ["app","standin"].some(n => file === evidence+"/"+n+".log")) seen.add(pid)
}
for (const p of [process.pid,process.ppid]) { check(ps.has(p) && cwd.get(p) === process.cwd()); seen.delete(p) }
for (const row of saved) {
  const p = +row.split(" ")[0]
  check(Number.isInteger(p) && p > 1 && row.split(" ").length === 6)
  try { process.kill(p,0) } catch (err) { check(err.code === "ESRCH"); continue }
  check(ps.get(p)?.stamp === row)
  seen.add(p)
}
for (const p of seen) {
  const info = ps.get(p)
  check(info)
  if (info.state.startsWith("Z")) continue
  const dir = cwd.get(p), cmd = info.cmd
  const proxy = cmd.includes(run+"/app/node_modules/") && /\/portless(\/dist\/cli\.js)? proxy start --foreground /.test(cmd) && read("portless/proxy.pid") === String(p)
  if (dir === run+"/browser" && cmd.includes("/Helpers/chrome_crashpad_handler ")) { pending++; continue }
  const browser = (cmd.includes(run+"/cli/") && cmd.includes("/cliDaemon.js ")) || cmd.includes("--user-data-dir="+run+"/profile")
  check((dir === run+"/app" && (saved.has(info.stamp) || proxy)) || (dir === run+"/browser" && browser))
  ours.push(p)
}
if (signal && ours.length) {
  const fresh = list("ps","-o","pid=,lstart=","-p",ours.join(",")).map(s => s.trim().replace(/\s+/g," "))
  check(ours.every(p => fresh.includes(ps.get(p).stamp)))
}
if (signal) for (const p of ours) {
  try { process.kill(p,signal) } catch (err) { check(err.code === "ESRCH") }
}
console.log(ours.length + pending)
JS
}
cleanup() {
  local left i
  owned && left=$(inspect SIGTERM) && [ -n "$left" ] || return 1
  for i in $(seq 20); do
    [ "$left" = 0 ] && break
    sleep 0.5
    left=$(inspect) || return 1
  done
  if [ "$left" != 0 ]; then owned && left=$(inspect SIGKILL) && sleep 0.5 || return 1; fi
  owned && left=$(inspect) && [ "$left" = 0 ] || return 1
  echo "all processes stopped"; rm -rf "${RUN:?}" && [ ! -e "$RUN" ] && echo "scratch removed" || return 1
  CHECKED= APP= STANDIN=; ls "$EVIDENCE" && echo "evidence: $EVIDENCE" && git -C "$REPO" --no-optional-locks status --short
}
cleanup

```

Expect `all processes stopped` and `scratch removed`. This also works after a crash or Ctrl-C. If inspection fails or another process uses the run, leave it intact and investigate before retrying. Keep `$EVIDENCE`. The checkout must show only your own changes.

## Report

Give each `want` line, the pictures you opened, console errors and the evidence path. Say that the model and the résumé were stand-ins and that answer quality, the live résumé, the deployed site and browsers other than Chrome were not covered. If the build or start failed, quote the error from the logs.
