import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const base = process.env.WIKI_BASE || "/TrafficEngine-Wiki/";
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
    assert.equal(await page.locator(".tiles a img").count(), 84);
    for (const part of ["boom_barrier_part", "led_device_part"]) {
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
  await go("de/docs/construction/");
  assert.match(await el(".caption").innerText(), /Endpunkte/);
  await go("tr/admin/");
  assert.equal(
    await el('meta[name="robots"]').getAttribute("content"),
    "noindex, nofollow",
  );
  const api = "https://api.github.com";
  await page.route(api + "/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const repo = "/repos/destanunal/TrafficEngine-Wiki";
    const contents =
      repo +
      "/contents/i18n/tr/docusaurus-plugin-content-docs/current/intro.mdx";
    const body =
      '---\ntitle: "Başlangıç"\n---\n\nimport Kit from "@site/src/components/Kit"\n\n<Kit ids="asphalt"/>\n\n## İlk adım\n\nBir yol çiz.\n';
    if (request.method() === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, PUT, OPTIONS",
          "access-control-allow-headers":
            "authorization, x-github-api-version, content-type",
        },
      });
      return;
    }
    let json;
    if (path === "/user") json = { login: "wiki-test-editor" };
    else if (path === repo) json = { permissions: { push: true } };
    else if (path === contents && request.method() === "PUT") {
      const payload = request.postDataJSON();
      assert.equal(payload.sha, "original");
      assert.equal(payload.branch, "main");
      assert.equal(
        Buffer.from(payload.content, "base64").toString("utf8"),
        body.replace("Bir yol çiz.", "İlk asfalt yolunu çiz."),
      );
      json = {
        content: { sha: "saved" },
        commit: {
          html_url:
            "https://github.com/destanunal/TrafficEngine-Wiki/commit/test",
        },
      };
    } else if (path === contents)
      json = {
        sha: "original",
        encoding: "base64",
        content: Buffer.from(body).toString("base64"),
      };
    assert(json, path);
    await route.fulfill({
      json,
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.getByLabel("GitHub erişim anahtarı").fill("mock-editor-token");
  await page.getByRole("button", { name: "Bağlan", exact: true }).click();
  await page.getByRole("button", { name: "Rehberi Aç" }).click();
  await page.locator(".adminFields textarea").fill("İlk asfalt yolunu çiz.\n");
  await page.getByRole("button", { name: "Önizle" }).click();
  assert.match(await el(".adminPreview").innerText(), /İlk asfalt yolunu çiz/);
  await page.getByRole("button", { name: "Değişiklikleri Yayımla" }).click();
  await page.getByRole("button", { name: "Yayını Onayla" }).click();
  await page.getByRole("link", { name: "GitHub kaydını gör" }).waitFor();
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
