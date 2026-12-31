import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const base = process.env.WIKI_BASE || "/TrafficEngine-Wiki/";
const catalogue = JSON.parse(fs.readFileSync("src/data/catalog.json", "utf8"));
const blockCount = catalogue.entries.filter((entry) => entry.block).length;
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const file = path.resolve(
    "build",
    p.slice(base.length) + (p.endsWith("/") ? "index.html" : ""),
  );
  if (
    !p.startsWith(base) ||
    !file.startsWith(path.resolve("build") + path.sep) ||
    !fs.existsSync(file) ||
    !fs.statSync(file).isFile()
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css",
      ".js": "text/javascript",
      ".json": "application/json",
      ".png": "image/png",
      ".svg": "image/svg+xml",
    }[path.extname(file)] || "application/octet-stream",
  );
  fs.createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
let browser;
try {
  browser = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
  const root = "http://127.0.0.1:" + server.address().port + base;
  const page = await browser.newPage({
    viewport: { width: 1430, height: 950 },
    colorScheme: "light",
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error")
      errors.push(page.url() + " " + m.text().slice(0, 180));
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const el = (s) => page.locator(s).first();
  const go = async (route) => {
    await page.goto(root + route, { waitUntil: "networkidle" });
    await el("main").waitFor();
  };
  const snap = async (name) =>
    page.screenshot({ path: "test-results/" + name + ".png" });
  for (const lang of ["", "tr/"]) {
    const tr = !!lang;
    await go(lang);
    await snap(tr ? "turkish" : "home");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    const search = el(".big input");
    await search.fill(tr ? "İngiliz anahtarı" : "wrench");
    await el(".big .results a").waitFor();
    await search.press("ArrowDown");
    await page.keyboard.press("Enter");
    await el(".record").waitFor();
    assert.match(await el(".record").innerText(), /trafficengine:wrench/);
    await go(lang + "docs/brush/");
    await page.keyboard.press("Control+k");
    assert(
      await el(".navbar .finder input").evaluate(
        (n) => document.activeElement === n,
      ),
    );
    await page.keyboard.press("Escape");
    await el(".spot").click();
    await el(".picture .enlarge").click();
    await el("dialog[open]").waitFor();
    await page.keyboard.press("Escape");
    await snap(tr ? "firca" : "brush");
    await go(lang + "docs/custom-sign/");
    const sign = page
      .locator("figure")
      .filter({ has: page.locator('img[src$="/parking.png"]') });
    await sign.locator(":scope > .picture .spot").nth(2).click();
    assert.match(
      await sign.locator(":scope > .caption").innerText(),
      tr ? /dört piksel/ : /four pixels/,
    );
    await sign.locator(":scope > .picture .enlarge").click();
    await sign.locator("dialog[open] img").evaluate((img) => img.decode());
    await page.keyboard.press("Escape");
    await go(lang + "docs/community/");
    assert.equal(
      await el('article a[href*="discord.gg"]').getAttribute("href"),
      "https://discord.gg/sTH8jFeQMW",
    );
    assert.equal(await page.locator('article a[href*="/issues"]').count(), 0);
    await el("article .communityInvite img").evaluate((img) => img.decode());
    assert.equal(await page.locator(".theme-doc-footer a").count(), 0);
    for (const width of [320, 1430]) {
      await page.setViewportSize({ width, height: 950 });
      const card = await el(".communityInvite img").boundingBox();
      const list = await page.locator("article ol").last().boundingBox();
      assert(
        card.width <= 240 &&
          card.width >= 200 &&
          card.y >= list.y + list.height - 1 &&
          card.x + card.width <= width,
      );
    }
    await snap(tr ? "discord-tr" : "discord-en");
    await go(lang + "docs/recipes/?id=house_number_sign");
    assert.match(
      await el(".tagNote").innerText(),
      tr ? /aynı etikete/ : /same tag/,
    );
    assert.equal(await page.locator(".record .craft").count(), 2);
    assert.equal(
      await page
        .locator(".record .craft")
        .nth(1)
        .locator(".loaderBadges span")
        .count(),
      2,
    );
    await el(".grid9 button[title*='nuggets/iron']").click();
    assert.match(
      await page.locator(".readout").nth(1).innerText(),
      /#forge:nuggets\/iron/,
    );
    assert.match(
      await page.locator(".readout").nth(1).innerText(),
      /#c:nuggets\/iron/,
    );
    await go(lang + "docs/blocks/");
    assert.equal(await page.locator(".tiles a img").count(), blockCount);
    for (const part of [
      "boom_barrier_part",
      "led_device_part",
      "crossing_light",
      "led_double_curved_traffic_pole",
      "traffic_island",
    ]) {
      const card = el('.tiles a[href$="=' + part + '"]');
      assert.doesNotMatch(await card.innerText(), /_/);
      await card.locator("img").evaluate((img) => {
        img.loading = "eager";
        return img.decode();
      });
    }
    await go(lang + "docs/recipes/?id=bus_shelter_bench");
    for (const id of ["spruce_slab", "iron_nugget"]) {
      await el('.grid9 img[src$="/' + id + '.png"]').evaluate((img) =>
        img.decode(),
      );
    }
    await snap(tr ? "bank" : "bench");
    await go(lang + "docs/recipes/?id=asphalt");
    assert.equal(await page.locator(".grid9").count(), 2);
    assert.equal(
      await page.locator(".grid9").first().locator(".slot").count(),
      9,
    );
    await el(".slot button").focus();
    assert.match(await el(".readout").innerText(), /#minecraft:coals/);
    await snap(tr ? "tarif" : "recipe");
    await go(lang + "docs/blocks/?id=bus_shelter_back");
    assert((await page.locator(".craft").count()) >= 3);
    await go(lang + "docs/items/?id=paint_brush");
    assert((await page.locator(".grid9").count()) > 0);
    await go(lang + "docs/blocks/?id=cracked_asphalt");
    assert.match(await el(".craft").innerText(), /hammer|çeki/i);
    await el('.grid9 a[href*="hammer"]').click();
    await el(".record code")
      .getByText("trafficengine:hammer")
      .or(page.locator(".record code", { hasText: "trafficengine:hammer" }))
      .first()
      .waitFor();
    await go(lang + "docs/blocks/?id=asphalt_slope");
    assert((await page.locator(".grid9.one").count()) > 0);
    await el(".filters input").fill(tr ? "durak" : "shelter");
    assert.equal(await page.locator(".tiles a").count(), 6);
    await go(lang + "docs/patterns/");
    await el(".filters input").fill("#2");
    assert.equal(await page.locator(".tiles>div").count(), 1);
    await el(".patterns button").click();
    await el(".patternZoom[open] img").waitFor();
    await page.keyboard.press("Escape");
    await el(".filters input").fill("");
    await el(".filters select").selectOption("letters");
    assert.equal(await page.locator(".tiles>div").count(), 26);
    const theme = el('.navbar button[class*="toggleButton"]');
    await theme.click();
    await snap(tr ? "acik" : "light");
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    await theme.click();
    for (const width of [820, 390, 320]) {
      await page.setViewportSize({ width, height: 820 });
      for (const path of [
        "",
        "docs/recipes/?id=traffic_light",
        "docs/signals/",
        "docs/custom-sign/",
      ]) {
        await go(lang + path);
        const size = await page.evaluate(() => [
          document.documentElement.scrollWidth,
          window.innerWidth,
        ]);
        assert(size[0] <= size[1], lang + path + " overflow " + size);
        if (width === 390)
          await snap(
            (tr ? "tr" : "en") + "-mobile-" + (path.split("/")[1] || "home"),
          );
      }
      await el(".navbar__toggle").click();
      await el(".navbar-sidebar .menu__link").waitFor();
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 1430, height: 950 });
    console.log(lang || "en", "flows OK");
  }
  await go("de/");
  assert.match(await el("h1").innerText(), /Baue deine Stadt/);
  const search = el(".big input");
  await search.fill("Kreisverkehr");
  await el('.big .results a[href*="/de/docs/roundabout/"]').waitFor();
  await go("de/docs/recipes/?id=house_number_sign");
  assert.match(await el(".tagNote").innerText(), /Materialgruppe/);
  assert.match(await el(".record h2").innerText(), /Hausnummer/);
  assert.equal(await page.locator(".theme-doc-footer a").count(), 0);
  for (const [brand, label] of [
    ["GitHub", "GitHub"],
    ["Discord", "Discord"],
  ]) {
    const button = el(".navbar .brand" + brand);
    assert.match(await button.innerText(), new RegExp(label));
    assert.match(
      await button.evaluate((a) => getComputedStyle(a, "::before").maskImage),
      /(?:\.svg|data:image\/svg\+xml)/,
    );
  }
  for (const locale of ["", "tr/", "de/"]) {
    await go(locale);
    for (const width of [1430, 375]) {
      await page.setViewportSize({ width, height: 900 });
      const news = page.locator(".releaseHighlights");
      assert.equal(await news.locator(".highlight").count(), 3);
      const card = await news.boundingBox();
      for (const text of await news.locator(".highlight > div").all()) {
        const box = await text.boundingBox();
        assert(box.width > card.width * 0.58, locale + " " + width);
      }
    }
    await page.locator(".releaseNotesLink").click();
    await page.waitForURL("**/" + locale + "docs/updates-28/");
    const sections = page.locator("article .markdown h2");
    await sections.nth(2).waitFor({ state: "visible" });
    assert.equal(await sections.count(), 3);
    await go(locale + "docs/crossing/");
    await page
      .locator('article a[href*="id=crossing_light"]')
      .first()
      .waitFor();
  }
  await page.setViewportSize({ width: 1430, height: 950 });
  await go("de/docs/construction/");
  assert.match(await el("article").innerText(), /Kurve · ab 3 Punkten/);
  await go("tr/admin/");
  assert.equal(
    await el('meta[name="robots"]').getAttribute("content"),
    "noindex, nofollow",
  );
  const api = "https://api.github.com";
  const docs = JSON.parse(fs.readFileSync("static/editor/intro.json"));
  let updated = false;
  await page.route(api + "/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.split("/TrafficEngine-Wiki")[1];
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, PATCH, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
    };
    if (req.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers });
    let json;
    if (path === "/commits/main")
      json = { sha: "head", commit: { tree: { sha: "tree" } } };
    if (path.startsWith("/contents/"))
      json = {
        content: Buffer.from(
          docs[path.includes("/tr/") ? 0 : path.includes("/de/") ? 2 : 1],
        ).toString("base64"),
      };
    if (path === "/git/trees") {
      const tree = req.postDataJSON().tree;
      assert.equal(tree.length, 3);
      for (const [i, word] of [
        "Yol çiz.",
        "Draw a road.",
        "Zeichne eine Straße.",
      ].entries()) {
        assert(tree[i].content.includes(word));
        assert(tree[i].content.includes("<Kit"));
      }
      json = { sha: "newtree" };
    }
    if (path === "/git/commits") json = { sha: "newcommit" };
    if (path === "/git/refs/heads/main") {
      assert.deepEqual(req.postDataJSON(), { sha: "newcommit", force: false });
      updated = true;
      json = {};
    }
    assert(json, path);
    await route.fulfill({ json, headers });
  });
  await page.evaluate(() =>
    Object.defineProperty(window, "Translator", {
      value: {
        create: async ({ targetLanguage }) => ({
          translate: async () =>
            targetLanguage === "en" ? "Draw a road." : "Zeichne eine Straße.",
          destroy() {},
        }),
      },
    }),
  );
  await el(".adminFields textarea").fill("Yol çiz.");
  await page.getByRole("button", { name: "Önizle" }).click();
  assert.match(await el(".adminPreview").innerText(), /Yol çiz/);
  await page.getByRole("button", { name: "Çevir ve incele" }).click();
  await page.getByLabel("GitHub erişim anahtarı").fill("mock-editor-token");
  await page.getByRole("button", { name: "Yayını Onayla" }).click();
  await page.getByRole("link", { name: "Yayını izle" }).waitFor();
  assert(updated);
  await page.unroute(api + "/**");
  await go("tr/docs/faq/");
  await el('article a[href="https://discord.gg/sTH8jFeQMW"]').waitFor();
  assert.equal(await page.locator("article .hash-link:visible").count(), 0);
  await go("tr/docs/items/");
  assert.equal(await page.locator(".tiles > a").count(), 9);
  await go("tr/docs/recipes/?id=traffic_display");
  const compact = await el(".record .craft").boundingBox();
  assert(compact.width <= 341);
  assert.equal(await page.locator(".navbar .brandLink svg:visible").count(), 0);

  assert.deepEqual(errors, []);
  console.log("No console or HTTP errors");
} finally {
  await browser?.close();
  server.close();
}
