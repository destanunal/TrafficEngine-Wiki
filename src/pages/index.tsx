import React from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Search from "../theme/SearchBar";
import { titles, url, useLang } from "../components/shared";
import release from "../../release.json";
const download = "https://www.curseforge.com/minecraft/mc-mods/trafficengine";
const categories = [
  [
    "roads",
    "asphalt",
    ["Roads & markings", "Yollar ve çizgiler", "Straßen und Markierungen"],
    [
      "Surfaces, lanes and curves",
      "Yüzeyler, şeritler ve virajlar",
      "Beläge, Fahrspuren und Kurven",
    ],
  ],
  [
    "signals",
    "traffic_light",
    ["Traffic lights", "Trafik lambaları", "Ampeln"],
    [
      "Signals, timing and controllers",
      "Sinyaller, süreler ve kontrolcüler",
      "Signale, Zeitpläne und Steuerungen",
    ],
  ],
  [
    "signs",
    "highway_direction_sign",
    ["Signs & displays", "Tabelalar ve ekranlar", "Schilder und Anzeigen"],
    [
      "Custom signs and LED panels",
      "Özel levhalar ve LED paneller",
      "Eigene Schilder und LED-Tafeln",
    ],
  ],
  [
    "street",
    "traffic_cone",
    ["Street infrastructure", "Sokak donanımları", "Straßenausstattung"],
    [
      "Bus stops, lighting and barriers",
      "Duraklar, aydınlatma ve bariyerler",
      "Haltestellen, Beleuchtung und Absperrungen",
    ],
  ],
  [
    "tools",
    "paint_brush",
    ["Tools & building", "Aletler ve inşaat", "Werkzeuge und Bau"],
    [
      "Painting, editing and blueprints",
      "Boyama, düzenleme ve planlar",
      "Markierungen, Editoren und Baupläne",
    ],
  ],
  [
    "recipes",
    "traffic_light_controller",
    ["Crafting recipes", "Üretim tarifleri", "Herstellungsrezepte"],
    [
      "Materials, grids and outputs",
      "Malzemeler, tarifler ve sonuçlar",
      "Zutaten, Raster und Ergebnisse",
    ],
  ],
] as const;
export default function Home() {
  const l = useLang(),
    root = useBaseUrl("/"),
    t = (en: string, tr: string, de: string) => [en, tr, de][l];
  const description = t(
    "Traffic Engine brings roads, working traffic lights, signs and city infrastructure to Minecraft.",
    "Traffic Engine ile Minecraft’a yollar, çalışan trafik lambaları, tabelalar ve şehir altyapısı ekle.",
    "Traffic Engine bringt Straßen, funktionierende Ampeln, Schilder und städtische Infrastruktur nach Minecraft.",
  );
  return (
    <Layout
      title={t(
        "Build your city, your way.",
        "Şehrini kendi tarzında kur.",
        "Baue deine Stadt nach deinen Vorstellungen.",
      )}
      description={description}
    >
      <main className="home">
        <section className="mast">
          <div className="scene">
            <img
              src={root + "junction.png"}
              alt={t(
                "Traffic Engine intersection",
                "Traffic Engine kavşağı",
                "Kreuzung mit Traffic Engine",
              )}
            />
          </div>
          <div className="inside">
            <div className="eyebrow">
              <i /> TRAFFIC ENGINE <span>/</span>{" "}
              {t("OFFICIAL WIKI", "RESMÎ WİKİ", "OFFIZIELLES WIKI")}{" "}
              <span>v{release.latestModVersion}</span>
            </div>
            <h1>
              {t("Build your city,", "Şehrini", "Baue deine Stadt")}{" "}
              <em>
                {t(
                  "your way.",
                  "kendi tarzında kur.",
                  "nach deinen Vorstellungen.",
                )}
              </em>
            </h1>
            <p>{description}</p>
            <div className="actions">
              <Link to={url("intro")}>
                {t("Get Started", "Başla", "Erste Schritte")} ↗
              </Link>
              <a href={download}>
                {t("Download Mod", "Modu indir", "Mod herunterladen")} ↓
              </a>
              <Link to={url("blocks")}>
                {t(
                  "Browse All Blocks",
                  "Tüm blokları gör",
                  "Alle Blöcke ansehen",
                )}{" "}
                →
              </Link>
            </div>
          </div>
        </section>
        <div className="inside">
          <div className="explore">
            <h2>
              {t("Explore the wiki", "Vikiyi keşfet", "Wiki durchsuchen")}
            </h2>
            <Search large />
          </div>
          <div className="routes">
            {categories.map((row) => (
              <Link key={row[0]} to={url(row[0])}>
                <img
                  width="58"
                  height="58"
                  alt=""
                  src={root + "icons/" + row[1] + ".png"}
                />
                <div>
                  <b>{row[2][l]}</b>
                  <small>{row[3][l]}</small>
                </div>
                <span>›</span>
              </Link>
            ))}
          </div>
          <div className="news">
            <section>
              <h2>
                {t(
                  "Popular guides",
                  "Popüler rehberler",
                  "Beliebte Anleitungen",
                )}
              </h2>
              {[
                "first-road",
                "intersection",
                "crossing",
                "lines",
                "roundabout",
                "custom-sign",
                "bus-stop",
                "repeat",
              ].map((id, i) => (
                <Link key={id} to={url(id)}>
                  <small>0{i + 1}</small>
                  {titles[id][l]}
                  <span>→</span>
                </Link>
              ))}
            </section>
            <section>
              <h2>
                {t("New in", "Yenilikler", "Neu in")} v{release.latestModVersion}
              </h2>
              <article className="releaseHighlights">
                <div className="highlight">
                  <img
                    width="58"
                    height="58"
                    loading="lazy"
                    src={root + "icons/bus_shelter_bench.png"}
                    alt=""
                  />
                  <div>
                    <Link to={url("shelter")}>{titles.shelter[l]} →</Link>
                    <p>
                      {t(
                        "Sit on shelter benches, which now align correctly next to corner glass. Fixed flickering at glass corners, rendering from behind and stray outlines above the glass.",
                        "Durak banklarına artık oturabilirsin. Banklar köşe camlarının yanında düzgün hizalanıyor. Köşelerdeki titreme, arkadan bakıldığında oluşan görüntü sorunları ve camın üstünde beliren seçim çizgileri düzeltildi.",
                        "Auf den Sitzbänken kann man jetzt sitzen. Neben Eckscheiben richten sie sich korrekt aus. Flackern an Glasecken, Darstellungsfehler von hinten und überstehende Auswahlrahmen wurden behoben.",
                      )}
                    </p>
                  </div>
                </div>
                <div className="highlight">
                  <img
                    src={root + "icons/bus_shelter_door.png"}
                    width="58"
                    height="58"
                    loading="lazy"
                    alt=""
                  />
                  <div>
                    <Link to={url("bus-stop")}>
                      {t("Sliding glass doors", "Sürgülü cam kapılar", "Glasschiebetüren")}{" "}
                      →
                    </Link>
                    <p>
                      {t(
                        "Press the button to open the slightly taller doors smoothly from the center. The frames fit more closely, the tracks are slimmer, and the button glows green at rest and red while the doors move.",
                        "Düğmeye basınca biraz daha yüksek olan kapılar ortadan akıcı biçimde iki yana açılıyor. Kasa daha sıkı oturuyor, raylar daha ince ve düğme beklerken yeşil, kapılar hareket ederken kırmızı yanıyor.",
                        "Per Taster öffnen sich die etwas höheren Türen gleichmäßig von der Mitte aus. Die Rahmen schließen bündiger, die Schienen sind schlanker und der Taster leuchtet im Stillstand grün und während der Bewegung rot.",
                      )}
                    </p>
                  </div>
                </div>
              </article>
            </section>
          </div>
          <footer>
            Traffic Engine · Destan{" "}
            <Link to={url("credits")}>{titles.credits[l]}</Link>
            <a href="https://github.com/destanunal/TrafficEngine">GitHub</a>
            <a href={download}>CurseForge</a>
            <a href="https://discord.gg/sTH8jFeQMW">Discord</a>
          </footer>
        </div>
      </main>
    </Layout>
  );
}
