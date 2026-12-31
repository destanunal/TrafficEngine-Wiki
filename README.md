# Traffic Engine Wiki

[English](https://destanunal.github.io/TrafficEngine-Wiki/) · [Türkçe](https://destanunal.github.io/TrafficEngine-Wiki/tr/) · [Deutsch](https://destanunal.github.io/TrafficEngine-Wiki/de/) · [Download](https://www.curseforge.com/minecraft/mc-mods/trafficengine) · [Discord](https://discord.gg/sTH8jFeQMW)

Official player documentation for Destan’s [Traffic Engine](https://github.com/destanunal/TrafficEngine). Traffic Engine builds on [TrafficCraft by MrJulsen](https://github.com/MisterJulsen/TrafficCraft). See [LICENSE](LICENSE) for GPL v3. The wiki is independent of Mojang and Microsoft.

## Tarayıcıdan düzenleme

1. Bu bilgisayarda **Wiki-Panel.cmd** dosyasına çift tıkla. Yerel panel yalnızca 127.0.0.1 üzerinde çalışır ve mevcut Git oturumuyla yayımlar. Konsolu açık tut. İlk kurulum için Node 24, Git, npm ci ve npm run build gerekir. Panel GitHub’daki güncel rehberleri okur ve çalışma dizinine dokunmadan yayımlar. Sonraki yerel geliştirme öncesinde git pull --ff-only ile güncelle.
2. Başka bilgisayarda [web panelini](https://destanunal.github.io/TrafficEngine-Wiki/tr/admin/) kullanabilirsin. Taslak için giriş gerekmez. Yayında sadece TrafficEngine-Wiki için Contents → Read and write izni olan fine-grained GitHub anahtarı gerekir.
3. Rehberi seç, Türkçe metni değiştir ve **Çevir ve incele** düğmesine bas. Masaüstü Chrome ilk kullanımda çeviri paketlerini indirir. Yalnızca değişen satırlar Türkçeden İngilizceye, ardından İngilizceden Almancaya çevrilir. Bağlantıların parantez içindeki adreslerini koru. Gerekirse dil sekmelerinden çeviriyi düzelt. Otomatik çeviriyi kapatıp tek bir dili de düzenleyebilirsin.
4. **Yayını Onayla** ile rehberi tek işlemde gönder. Taslaklar kullandığın tarayıcıda saklanır. [Actions](https://github.com/destanunal/TrafficEngine-Wiki/actions) üzerinden yayını takip et. Aynı rehber başka yerde değiştiyse panel üzerine yazmaz. Yerel kayıt testi için node scripts/test-panel.mjs komutunu panel kapalıyken çalıştır.

[İngilizce rehberler](docs) · [Türkçe rehberler](i18n/tr/docusaurus-plugin-content-docs/current) · [Almanca rehberler](i18n/de/docusaurus-plugin-content-docs/current) · [Ana sayfa](src/pages/index.tsx) · [Renkler ve boyutlar](src/css/site.css) · [Blok açıklamaları](src/components/notes.json)

## Develop

Install Node.js 24 with npm and use the lockfile. The reviewed catalogue and mod images are checked in. No mod checkout, tokens, database or game installation is needed for the site build.

```sh
npm ci
npm start
npm start -- --locale tr
npm start -- --locale de
npm run check
npm run build
npm run serve
npm test
```

Run each development server separately. The production build includes all three languages. Tests start an isolated local server for the built files, use Chrome locally and use Playwright Chromium on CI. To run without Chrome, install Chromium with npx playwright install chromium and set CI=true for the test process. Screenshots are written to test-results.

## Edit documentation

- Keep matching MDX files in docs and the de and tr translation directories. Use relative MDX links. Match titles with navigation.json. Category labels live in i18n/tr/docusaurus-plugin-content-docs/current.json and navbar translations in i18n/tr/docusaurus-theme-classic.
- Edit all three languages together. Run npm run sync after reviewing the translations, then npm run check. The build warns on unreviewed changes and regenerates search automatically. npm run check still enforces the translation manifest. Missing pages, mismatched titles and section counts block publication. Matching hashes and heading counts cannot judge translation quality.
- Edit per-item notes in src/components/notes.json. The Kit component links item IDs. [SCREENSHOTS.md](SCREENSHOTS.md) lists capture steps, sources and hotspot authoring. Never use simulated GUI screenshots.
- The build writes local search indexes from MDX and names. Each language downloads its index when the search field receives focus. Ctrl/Cmd + K focuses the navbar search. Arrow keys move through results. Escape closes the list.

## Update the stable snapshot

1. Run npm run discover. It reads successful public TrafficEngine Actions runs and reports whether the release channel was declared in the workflow or already reviewed. It proposes branch commits at publication time. Review the exact commits against the release job and files before copying the candidate into release.json. For dispatch-based releases, verify the release channel and version in the Check release settings job log, confirm all four uploads succeeded, and use the exact checkout SHA from each build job. Never promote a working branch automatically.
2. Place full Git checkouts named TrafficEngine-1.21.1 and TrafficEngine-1.20.1 beside this project or under MOD_ROOT. Both must contain the release workflow commit in their Git history. Use clean trees at the reviewed source commits. A README-only difference is fine.
3. Run npm run generate. It validates the release run, source revisions, Gradle version and working trees. It reads both registry classes from the newer source, verifies the other branch for parity, and merges common and loader recipes from both trees. It does not compile or run mod code. The release workflow commit is separate from the mod source commits.
4. Review the printed additions, removals, changes and guide groups. Check the diff of src/data/catalog.json and static/icons, static/logo.png and static/patterns. Remove obsolete generated images after review. Review pattern ordering against RoadPatternNumbers and PatternCatalog whenever either changes. Extend parsers for new registration or serializer conventions before publishing.
5. Update the home highlights and manual guides in all three languages, then npm run sync, npm run build and npm test. The generator never writes MDX. Keep only the current stable snapshot. Push reviewed changes to main.

## Publish

The public repository is destanunal/TrafficEngine-Wiki. Select GitHub Actions in Settings → Pages. The Pages workflow builds, tests and deploys build/ on main or by manual dispatch with the built-in GitHub token. No CurseForge credential is used. See [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

For wiki.trafficengine.net, verify domain ownership in GitHub, add the custom domain to Pages, point the DNS CNAME for wiki to destanunal.github.io and enable HTTPS once available. Set WIKI_URL to https://wiki.trafficengine.net and WIKI_BASE to / in the workflow environment for both build and test. Rebuild and check all three languages, redirects, sitemap and Open Graph URLs. The standard project path is /TrafficEngine-Wiki/.

## Provenance

- [Reviewed publisher run](https://github.com/destanunal/TrafficEngine/actions/runs/48376099614) and [source pins](release.json). Registry names, mod textures, models, pattern numbers and recipes come from the GPL v3 project. The original notices and source are available at the pinned revisions in the linked repository.
- [Screenshots](SCREENSHOTS.md) combine in-game captures from the 2.6 Fabric development client with the mod’s own CurseForge gallery. The layout can differ with language, game settings and release. The renderer samples mod textures, custom quads and model rotations. It approximates lighting, missing vanilla materials and tint. Dynamic text and game render layers are not reproduced. Invisible helper cells use their associated arm and display models. Round signs show sample mod designs.
- Vanilla recipe inputs use in-game images from the [Minecraft Item Gallery public CDN](https://mcitemgallery.com/docs) loaded on demand without a referrer. When unavailable, slots retain initials, names and exact identifiers. No vanilla resource pack files are distributed. Exact IDs and tags come from recipes. Tag membership depends on loaded packs.
- Original project credit: MrJulsen, TrafficCraft. See the upstream source for the original notices.
