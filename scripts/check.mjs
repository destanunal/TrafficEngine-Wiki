import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const read = (p) => fs.readFileSync(p, "utf8").replaceAll("\r", "");
const data = JSON.parse(read("src/data/catalog.json")),
  groups = JSON.parse(read("navigation.json"));
const titles = Object.assign({}, ...groups.map((g) => g.pages));
assert.equal(data.version, JSON.parse(read("release.json")).version);
assert.equal(new Set(data.entries.map((e) => e.id)).size, data.entries.length);
const locales = ["en", "tr", "de"];
const indexes = locales.map(() => []),
  hashes = {};
fs.mkdirSync("static/editor", { recursive: true });
for (const [id, names] of Object.entries(titles)) {
  const texts = locales.map((locale) => {
    const dir =
      locale === "en"
        ? "docs"
        : "i18n/" + locale + "/docusaurus-plugin-content-docs/current";
    return read(dir + "/" + id + ".mdx");
  });
  fs.writeFileSync(
    "static/editor/" + id + ".json",
    JSON.stringify([texts[1], texts[0], texts[2]]),
  );
  for (const translated of texts.slice(1))
    assert.equal(
      translated.match(/^## /gm)?.length,
      texts[0].match(/^## /gm)?.length,
      id,
    );
  texts.forEach((s, l) => {
    assert(
      s.includes('title: "' + names[l] + '"') && s.trim().length > 100,
      id,
    );
    indexes[l].push([
      names[l],
      "/docs/" + id + "/",
      names[l] + " " + s.replace(/---[^]*?---|<.*?>|^import .*/gm, ""),
    ]);
  });
  hashes[id] = texts.map((s) => createHash("sha256").update(s).digest("hex"));
}
for (const e of data.entries) {
  assert(
    titles[e.group] &&
      e.name.length === locales.length &&
      e.name.every(Boolean),
    e.id,
  );
  assert(
    e.model &&
      !e.name.includes(e.id) &&
      fs.existsSync("static/icons/" + e.id + ".png"),
    e.id,
  );
  indexes.forEach((idx, l) =>
    idx.push([
      e.name[l],
      "/docs/" + (e.block ? "blocks" : "items") + "/?id=" + e.id,
      e.name.join(" ") + " trafficengine:" + e.id,
    ]),
  );
}
for (const r of data.recipes) {
  assert(
    data.entries.some((e) => e.id === r.result) &&
      r.count > 0 &&
      r.grid.length <= 9,
  );
  assert(
    [
      "minecraft:crafting_shaped",
      "minecraft:crafting_shapeless",
      "minecraft:stonecutting",
      "trafficengine:damageable_item_recipe",
    ].includes(r.type),
  );
  for (const i of r.grid.flat())
    if (i.startsWith("trafficengine:"))
      assert(
        data.entries.some((e) => e.id === i.slice(14)),
        i,
      );
}
for (const p of data.patterns)
  assert(fs.existsSync("static/patterns/" + p.id + ".png"));
for (const [l, idx] of indexes.entries())
  fs.writeFileSync(
    "static/search-" + l + ".json",
    JSON.stringify(
      idx.map(([n, url, s]) => [
        n,
        url,
        s
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replaceAll("ı", "i")
          .replaceAll("_", " ")
          .replaceAll("duragi", "duragi durak"),
      ]),
    ),
  );
if (process.argv.includes("--sync"))
  fs.writeFileSync("translations.json", JSON.stringify(hashes, null, 2) + "\n");
const reviewed = JSON.parse(read("translations.json"));
if (process.argv.includes("--web-edit")) {
  for (const [id, pair] of Object.entries(hashes)) {
    const changed = locales.filter((_, i) => pair[i] !== reviewed[id]?.[i]);
    if (changed.length)
      console.warn(
        "::warning file=docs/" +
          id +
          ".mdx::Review translations for " +
          id +
          " (" +
          changed.join(", ") +
          " changed) and run npm run sync after review.",
      );
  }
} else {
  assert.deepEqual(
    hashes,
    reviewed,
    "Review translation changes, then node scripts/check.mjs --sync",
  );
}
console.log(
  Object.keys(titles).length,
  "guides across " + locales.length + " languages,",
  data.entries.length,
  "entries,",
  data.recipes.length,
  "recipes",
);

fs.writeFileSync(
  "src/data/kit.json",
  JSON.stringify(
    Object.fromEntries(data.entries.map((e) => [e.id, [e.block, ...e.name]])),
  ),
);
