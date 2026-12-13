import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.WIKI_BASE || "/TrafficEngine-Wiki/";
const origin = process.env.WIKI_URL || "https://destanunal.github.io";
const read = (path) => fs.readFileSync("build/" + path, "utf8");
const site = fs
  .readdirSync("build", { recursive: true })
  .filter(
    (x) =>
      x.endsWith(".html") &&
      !x.replaceAll("\\", "/").endsWith("404/index.html"),
  );
let links = 0;
for (const prefix of ["", "tr/", "de/"]) {
  // The locale dropdown uses /404/ while Pages serves 404.html.
  const file = prefix + "404.html";
  const html = read(file).replaceAll("/404.html/", "/404.html");
  fs.writeFileSync("build/" + file, html);
  fs.mkdirSync("build/" + prefix + "404", { recursive: true });
  fs.writeFileSync("build/" + prefix + "404/index.html", html);
  const sitemap = read(prefix + "sitemap.xml");
  for (const [, target] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
    assert(target.startsWith(origin + base), target);
    assert(
      fs.existsSync(
        "build/" + target.slice((origin + base).length) + "index.html",
      ),
      target,
    );
  }
}
for (const file of site) {
  const html = read(file);
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = url.split(/[?#]/)[0];
    assert(path.startsWith(base), file + " → " + path);
    assert(
      fs.existsSync(
        "build/" +
          path.slice(base.length) +
          (path.endsWith("/") ? "index.html" : ""),
      ),
      file + " → " + path,
    );
    links++;
  }
}
console.log(
  site.length,
  "HTML files,",
  links,
  "local references, all sitemaps OK",
);
