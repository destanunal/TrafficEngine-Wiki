import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { render } from "./render.mjs";
const read = (p) => fs.readFileSync(p, "utf8"),
  json = (p) => JSON.parse(read(p));
const release = json("release.json");
const git = (dir, ...args) =>
  execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" }).trim();
assert.equal(release.channel, "release");
const recipes = [],
  sources = {};
for (const [mc, sha] of Object.entries(release.sources)) {
  const dir = (process.env.MOD_ROOT || "..") + "/TrafficEngine-" + mc;
  sources[mc] = dir;
  assert.match(sha, /^[0-9a-f]{40}$/);
  const paths = [
    "common/src",
    "gradle.properties",
    "mod_icon.png",
    "fabric/src",
    mc === "1.21.1" ? "neoforge/src" : "forge/src",
  ];
  assert.equal(
    git(dir, "diff", "--name-only", sha, "--", ...paths),
    "",
    "Source differs from reviewed release",
  );
  assert.equal(
    git(dir, "ls-files", "--others", "--exclude-standard", "--", ...paths),
    "",
  );
  assert.equal(
    read(dir + "/gradle.properties").match(/mod_version\s*=\s*(\S+)/)[1],
    release.version,
  );
  for (const loader of [
    "common",
    "fabric",
    mc === "1.21.1" ? "neoforge" : "forge",
  ]) {
    const folder =
      dir +
      "/" +
      loader +
      "/src/main/resources/data/trafficengine/" +
      (mc === "1.21.1" ? "recipe" : "recipes");
    for (const file of fs
      .readdirSync(folder, { recursive: true })
      .filter((x) => x.endsWith(".json"))
      .sort()) {
      const r = json(folder + "/" + file);
      const ing = (x) =>
        Array.isArray(x)
          ? x.map(ing).flat()
          : [x?.tag ? "#" + x.tag : x?.item || x || ""];
      const grid = r.pattern
        ? Array.from({ length: 9 }, (_, i) =>
            ing(r.key[r.pattern[Math.floor(i / 3)]?.[i % 3]]),
          )
        : (r.ingredients || [r.ingredient]).map(ing);
      const data = {
        file: file.replaceAll("\\", "/"),
        type: r.type,
        grid,
        result: (r.result.id || r.result.item || r.result).replace(
          "trafficengine:",
          "",
        ),
        count: r.result.count || r.count || 1,
      };
      const key = JSON.stringify(data),
        label = loader === "common" ? "common" : loader;
      const match = recipes.find((x) => x.key === key);
      if (match) {
        if (!match.loaders.includes(label)) match.loaders.push(label);
      } else recipes.push({ ...data, key, loaders: [label] });
    }
  }
}
const dir = sources["1.21.1"],
  main = dir + "/common/src/main/",
  java = main + "java/com/destan/trafficengine/",
  a = main + "resources/assets/trafficengine";
const workflow = git(
  dir,
  "show",
  release.workflow + ":.github/workflows/release.yml",
);
const usesDispatchInputs =
  workflow.includes("RELEASE_CHANNEL: ${{ inputs.channel }}") &&
  workflow.includes("RELEASE_VERSION: ${{ inputs.version }}");
if (!usesDispatchInputs) {
  assert.match(workflow, /RELEASE_CHANNEL:\s*release\b/);
  assert(workflow.includes("RELEASE_VERSION: " + release.version + "\n"));
}
{
  const res = await fetch(
    "https://api.github.com/repos/destanunal/TrafficEngine/actions/runs/" +
      release.run,
  );
  assert(res.ok);
  const run = await res.json();
  assert.equal(run.head_sha, release.workflow);
  assert.equal(run.conclusion, "success");
  if (usesDispatchInputs) {
    // The public run has no channel field for workflow_dispatch. Review the
    // release settings and exact source checkouts in the job logs before pinning.
    assert.equal(run.event, "workflow_dispatch");
    const jobsResponse = await fetch(run.jobs_url);
    assert(jobsResponse.ok);
    const { jobs } = await jobsResponse.json();
    assert(
      jobs.some(
        (job) =>
          job.name === "Check release settings" && job.conclusion === "success",
      ),
    );
    for (const distribution of [
      "1.20.1 fabric",
      "1.20.1 forge",
      "1.21.1 fabric",
      "1.21.1 neoforge",
    ]) {
      assert(
        jobs.some(
          (job) =>
            job.name.endsWith("Upload " + distribution + " to curseforge") &&
            job.conclusion === "success",
        ),
        distribution,
      );
    }
  }
  for (const [mc, sha] of Object.entries(release.sources)) {
    const list = await fetch(
      "https://api.github.com/repos/destanunal/TrafficEngine/commits?sha=mc-" +
        mc +
        "&until=" +
        encodeURIComponent(run.created_at) +
        "&per_page=1",
    );
    assert(list.ok);
    assert.equal((await list.json())[0].sha, sha, "Release commit mismatch");
  }
  assert.equal(
    run.display_title,
    "Traffic Engine " + release.version + " - publish (curseforge)",
  );
}
const lang = ["en_us", "tr_tr", "de_de"].map((l) =>
  json(a + "/lang/" + l + ".json"),
);
const names = (key, def) => lang.map((l) => l[key] || lang[0][key] || def);
for (const p of ["static/icons", "static/patterns", "src/data"])
  fs.mkdirSync(p, { recursive: true });
fs.copyFileSync(dir + "/mod_icon.png", "static/logo.png");
const helperNames = {
  boom_barrier_part: [
    "Boom Barrier Arm Section",
    "Kollu Bariyer Kol Parçası",
    "Schrankenarmsegment (Hilfsblock)",
  ],
  led_device_part: [
    "LED Display Section",
    "LED Ekran Parçası",
    "LED-Anzeigesegment (Hilfsblock)",
  ],
};
const germanFallback = {
  variable_speed_sign: "Elektronische Tempoanzeige",
  boom_barrier: "Schranke",
  boom_barrier_arm: "Schrankenarm",
  blueprint_tool: "Bauplanwerkzeug",
};
const entries = [];
for (const file of ["Blocks", "Items"]) {
  const src = read(java + "registry/Mod" + file + ".java");
  const legacy = read(
    sources["1.20.1"] +
      "/common/src/main/java/com/destan/trafficengine/registry/Mod" +
      file +
      ".java",
  );
  const registered = (s) =>
    Array.from(
      s.matchAll(
        /=\s*(register(?:Colored)?Block(?:WithoutItem)?|ITEMS\.register)\("([^"]+)"/g,
      ),
      (m) => m[1] + "/" + m[2],
    ).sort();
  assert.deepEqual(
    registered(src),
    registered(legacy),
    "Registry mismatch between sources",
  );
  for (const [, method, id] of src.matchAll(
    /=\s*(register(?:Colored)?Block(?:WithoutItem)?|ITEMS\.register)\("([^"]+)"/g,
  )) {
    const block = file === "Blocks",
      helper = method.endsWith("WithoutItem");
    const model = render(a, id, "static/icons/" + id + ".png");
    const state =
      block && fs.existsSync(a + "/blockstates/" + id + ".json")
        ? json(a + "/blockstates/" + id + ".json")
        : null;
    const group = ([
      [/bus_shelter/, "shelter"],
      [/linker|controller|request_button/, "controller"],
      [/crossing_light$/, "crossing"],
      [/traffic_light/, "signals"],
      [/warning_light/, "warning"],
      [/^traffic_island$/, "roads"],
      [/street_lamp|tube_lamp/, "lamps"],
      [/blueprint/, "blueprint"],
      [/sign_post|pole/, "poles"],
      [
        /direction_sign|town_sign|street_sign|house_number|chevron/,
        "direction",
      ],
      [/display|led_|variable_speed/, "displays"],
      [/sign|catalogue/, "signs"],
      [/brush|paint_bucket/, "brush"],
      [/construction/, "construction"],
      [/speed_bump|asphalt|concrete(?!_barrier)|sidewalk|road_salt/, "roads"],
      [/boom_|hydraulic|retractable/, "access"],
      [/hammer|wrench/, "tools"],
    ].find(([r]) => r.test(id)) || [null, "street"])[1];
    entries.push({
      id,
      block,
      helper,
      group,
      name:
        helperNames[id] ??
        names((block ? "block" : "item") + ".trafficengine." + id, id),
      model,
      state: state
        ? Object.keys(state.variants || {}).length || state.multipart?.length
        : 0,
      color: method === "registerColoredBlock",
    });
    if (germanFallback[id]) entries.at(-1).name[2] = germanFallback[id];
  }
}
const patterns = [];
assert(
  read(java + "Constants.java").includes("MAX_ASPHALT_PATTERNS = 320;"),
  "Review RoadPatternNumbers",
);
for (let n = 0; n < 315; n++) {
  if (n === 29 || n === 30) continue;
  for (const id of [
    n,
    ...({ 1: [316], 23: [318, 319], 246: [317], 299: [315] }[n] || []),
  ]) {
    const cat = !id
      ? "symbols"
      : id <= 242 || [259, 260, 316, 318, 319].includes(id)
        ? "lines"
        : id <= 258 || id === 317
          ? "arrows"
          : id <= 286
            ? "letters"
            : id <= 296
              ? "numbers"
              : "symbols";
    const name = lang.map(
      (l) =>
        l["gui.trafficengine.patterns.name." + id] ||
        (cat === "letters"
          ? String.fromCharCode(id - 261 + 65)
          : cat === "numbers"
            ? String(id - 287)
            : (l["gui.trafficengine.patterns.number"] || "Muster #%s").replace(
                "%s",
                patterns.length,
              )),
    );
    fs.copyFileSync(
      a + "/textures/block/" + (id ? "patterns/" + id : "sign_blank") + ".png",
      "static/patterns/" + id + ".png",
    );
    patterns.push({ id, cat, name });
  }
}
const out = "src/data/catalog.json";
const old = fs.existsSync(out)
  ? json(out)
  : { entries: [], recipes: [], patterns: [] };
const data = {
  version: release.version,
  entries,
  recipes: recipes.map(({ key, ...r }) => r),
  patterns,
};
const byId = (d, id) =>
  JSON.stringify([
    d.entries.find((x) => x.id === id),
    d.recipes.filter((r) => r.result === id),
  ]);
console.log({
  entries: entries.length,
  patterns: patterns.length,
  recipes: recipes.length,
  missing: entries.filter((x) => !x.model || x.name.includes(x.id)),
  unregistered: recipes
    .filter((x) => !entries.some((y) => x.result === y.id))
    .map((r) => r.result),
});
const changed = entries
  .filter((e) => byId(old, e.id) !== byId(data, e.id))
  .map((x) => x.group + "/" + x.id);
const removed = old.entries
  .filter((e) => !entries.some((x) => x.id === e.id))
  .map((x) => x.id);
console.log(
  "Review guides in all languages",
  changed.join(" "),
  "Removed",
  removed,
  "Patterns changed",
  JSON.stringify(old.patterns) !== JSON.stringify(patterns),
);
fs.writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
