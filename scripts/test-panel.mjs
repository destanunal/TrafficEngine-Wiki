import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { parse } from "../src/components/wikiAdmin.ts";
fs.mkdirSync("test-results", { recursive: true });
const target = path.resolve(fs.mkdtempSync("test-results/mock-"));
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
git("clone", "--bare", "--quiet", ".", target);
const s = spawn(process.execPath, ["scripts/panel.mjs", "--no-open"], {
  stdio: ["ignore", "pipe", "inherit"],
  env: {
    ...process.env,
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "url." + target.replaceAll("\\", "/") + ".insteadOf",
    GIT_CONFIG_VALUE_0: "https://github.com/destanunal/TrafficEngine-Wiki.git",
    GIT_ALLOW_PROTOCOL: "file",
  },
});
try {
  await new Promise((res, rej) => {
    s.stdout.once("data", res);
    s.once("exit", rej);
  });
  const url = "http://127.0.0.1:48261";
  const source = await (await fetch(url + "/guide/intro")).json();
  const draft = source.map((v, i) =>
    parse(v).map((f, j) => (j ? f.value : ["Yol.", "Road.", "Straße."][i])),
  );
  const post = (origin) =>
    fetch(url + "/publish", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({ source, draft, id: "intro" }),
    });
  assert.equal((await post("https://example.org")).status, 403);
  assert.equal((await post(url)).status, 200);
  assert.equal((await post(url)).status, 409);
  assert.equal(
    git("-C", target, "diff", "--name-only", "main^", "main").trim().split("\n")
      .length,
    3,
  );
  console.log(git("-C", target, "show", "--stat", "--oneline", "main"));
} finally {
  s.kill();
}
