// Runs the verify guide's Clean up section against small stand-in processes.
// Fake ps and lsof on PATH fail or shorten only the machine-wide listings, so a
// cleanup that trusts a per-process check alone would stop and delete too early.
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";

const guide = readFileSync(join(import.meta.dirname, "../.agents/skills/verify/SKILL.md"), "utf8");

const section = guide.slice(guide.indexOf("## Clean up"));

const cleanup =
  /```sh\n([\s\S]*?)```/u.exec(section.slice(0, section.indexOf("\n## ", 5)))?.[1] ?? "";

// Newer Launch blocks write the run path as the first line of procs.
const header = guide.includes(`printf '%s\\n' "$RUN" > "$RUN/procs"`);

const shells = ["/bin/bash", "/bin/zsh"].filter((shell) => existsSync(shell));

const real = (tool: string) =>
  spawnSync("sh", ["-c", `command -v ${tool}`], { encoding: "utf8" }).stdout.trim();

const tools = { ps: real("ps"), lsof: real("lsof") };

// FAULT names which machine-wide listing misbehaves. Per-process calls (-p) stay real.
const shim = (tool: "ps" | "lsof", wide: string) => `#!/bin/sh
case " $* " in *" -p "*) exec ${tools[tool]} "$@" ;; esac
case "$FAULT" in
  ${tool}-fails) exit 1 ;;
  ${tool}-only-self) ${tools[tool]} "$@" | ${wide} ;;
  *) exec ${tools[tool]} "$@" ;;
esac
`;

let roots: string[] = [];

let processes: ChildProcess[] = [];

// A zombie has exited even though its PID still answers, so read its state.
function isAlive(pid: number) {
  const state = spawnSync(tools.ps, ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" });

  return state.status === 0 && state.stdout.trim() !== "" && !state.stdout.trim().startsWith("Z");
}

// Recorded exactly as Launch writes it, including ps column padding.
function stamp(pid: number) {
  return spawnSync(tools.ps, ["-o", "pid=,lstart=", "-p", String(pid)], {
    encoding: "utf8",
    env: { NODE_ENV: "test", PATH: process.env.PATH, LC_ALL: "C", TZ: "UTC0" },
  }).stdout.replace(/\n$/u, "");
}

afterEach(() => {
  for (const child of processes) {
    child.kill("SIGKILL");
  }

  for (const root of roots) {
    const record = join(root, "app.pid");
    const pid = existsSync(record) ? Number(readFileSync(record, "utf8")) : 0;

    if (pid > 1 && isAlive(pid)) {
      process.kill(pid, "SIGKILL");
    }

    rmSync(root, { recursive: true, force: true });
  }

  processes = [];
  roots = [];
});

function writeShims(bin: string) {
  writeFileSync(join(bin, "ps"), shim("ps", `awk -v me="$PPID" '$1 == me'`));
  writeFileSync(
    join(bin, "lsof"),
    shim("lsof", `awk -v me="p$PPID" '/^p/ { keep = ($0 == me) } keep'`),
  );
  chmodSync(join(bin, "ps"), 0o755);
  chmodSync(join(bin, "lsof"), 0o755);
}

// A waiting sh parent reaps the stand-in app, as the user's shell or launchd would.
// Only the app holds its log open, and paths go through the environment so no
// command line mentions the run folder.
function startApp(root: string, run: string, evidence: string) {
  const holder = spawn(
    "sh",
    ["-c", '(cd "$APP_DIR" && exec sleep 60 >> "$APP_LOG" 2>&1) & echo $! > "$APP_PID"; wait'],
    {
      cwd: root,
      stdio: "ignore",
      env: {
        NODE_ENV: "test",
        PATH: process.env.PATH,
        APP_DIR: join(run, "app"),
        APP_PID: join(root, "app.pid"),
        APP_LOG: join(evidence, "app.log"),
      },
    },
  );

  processes.push(holder);
  spawnSync("sh", [
    "-c",
    'for i in $(seq 100); do [ -s "$1" ] && exit 0; sleep 0.02; done; exit 1',
    "sh",
    join(root, "app.pid"),
  ]);

  return Number(readFileSync(join(root, "app.pid"), "utf8"));
}

function stage() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "verify-cleanup-")));

  roots.push(root);

  const [repo, run, evidence, bin, other] = ["repo", "run", "evidence", "bin", "other"].map(
    (name) => join(root, name),
  );

  for (const dir of [join(run, "app"), evidence, bin, other]) {
    mkdirSync(dir, { recursive: true });
  }

  // Hooks export GIT_DIR, so initialize the stand-in checkout without inheriting it.
  spawnSync("git", ["init", "-q", repo], { env: { NODE_ENV: "test", PATH: process.env.PATH } });
  writeShims(bin);

  const app = startApp(root, run, evidence);
  const decoy = spawn("sleep", ["60"], { cwd: root, stdio: "ignore" });

  processes.push(decoy);
  writeFileSync(join(run, "procs"), `${header ? `${run}\n` : ""}${stamp(app)}\n`);

  const marker = spawnSync(
    "ls",
    ["-di", `${run}/.`, `${repo}/.`, `${evidence}/.`, `${run}/procs`],
    {
      encoding: "utf8",
    },
  );

  writeFileSync(join(run, ".verify-run"), marker.stdout);

  // An unrelated folder whose procs file names a real process with its true start time.
  writeFileSync(join(other, "procs"), `${header ? `${other}\n` : ""}${stamp(decoy.pid ?? 0)}\n`);

  return { root, repo, run, evidence, bin, app, decoy: decoy.pid ?? 0, other };
}

function clean(
  shell: string,
  state: Readonly<ReturnType<typeof stage>>,
  fault = "",
  run = state.run,
) {
  return spawnSync(shell, ["-c", cleanup], {
    cwd: state.repo,
    encoding: "utf8",
    timeout: 60_000,
    env: {
      NODE_ENV: "test",
      PATH: `${state.bin}:${process.env.PATH ?? ""}`,
      HOME: state.root,
      RUN: run,
      REPO: state.repo,
      EVIDENCE: state.evidence,
      FAULT: fault,
    },
  });
}

test("the guide has a Clean up block", () => {
  expect(cleanup).toMatch(/rm -rf/u);
});

describe.skipIf(!tools.ps || !tools.lsof).each(shells)("%s", (shell) => {
  test("stops this run's app and removes only the run folder", () => {
    const state = stage();
    const result = clean(shell, state);

    expect(result.status, result.stdout + result.stderr).toBe(0);
    expect(result.stdout).toContain("scratch removed");
    expect(existsSync(state.run)).toBe(false);
    expect(isAlive(state.app)).toBe(false);
    expect(isAlive(state.decoy)).toBe(true);
    expect(existsSync(join(state.evidence, "app.log"))).toBe(true);
  });

  test("refuses an unrelated folder that holds a procs file", () => {
    const state = stage();
    const result = clean(shell, state, "", state.other);

    expect(result.status).not.toBe(0);
    expect(isAlive(state.decoy)).toBe(true);
    expect(existsSync(join(state.other, "procs"))).toBe(true);
  });

  test.each(["ps-fails", "lsof-fails", "ps-only-self", "lsof-only-self"])(
    "keeps the run and its app when the machine-wide listing is %s",
    (fault) => {
      const state = stage();
      const result = clean(shell, state, fault);

      expect(result.status, result.stdout).not.toBe(0);
      expect(result.stdout).not.toContain("scratch removed");
      expect(existsSync(state.run)).toBe(true);
      expect(isAlive(state.app)).toBe(true);
      expect(isAlive(state.decoy)).toBe(true);
    },
  );
});
