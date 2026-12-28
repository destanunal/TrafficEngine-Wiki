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
              <span>v{release.version}</span>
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
                {t("New in", "Yenilikler", "Neu in")} v{release.version}
              </h2>
              <article className="releaseHighlights">
                <div className="highlight">
                  <img
                    width="58"
                    height="58"
                    loading="lazy"
                    src={root + "icons/netherite_road_construction_tool.png"}
                    alt=""
                  />
                  <div>
                    <Link to={url("construction")}>
                      {titles.construction[l]} →
                    </Link>
                    <p>
                      {t(
                        "Plan straight and curved roads with waypoints. Set width, preview the route, and add lane and edge lines as you build.",
                        "Rota noktalarıyla düz ve virajlı yollar planla. Genişliği ayarla, önizle ve yolu döşerken şerit ile kenar çizgilerini ekle.",
                        "Plane gerade Straßen und Kurven mit Wegpunkten. Lege die Breite fest, prüfe die Vorschau und baue Trenn- und Randlinien gleich mit.",
                      )}
                    </p>
                  </div>
                </div>
                <div className="highlight">
                  <img
                    width="58"
                    height="58"
                    loading="lazy"
                    src={root + "icons/pedestrian_railing.png"}
                    alt=""
                  />
                  <div>
                    <Link to={url("street")}>
                      {t(
                        "Barriers & railings",
                        "Bariyerler ve Korkuluklar",
                        "Absperrungen und Geländer",
                      )}{" "}
                      →
                    </Link>
                    <p>
                      {t(
                        "Connect safety barriers to walls and fences, walk between folded scissor barriers, and paint railing sections separately.",
                        "Güvenlik bariyerlerini duvar ve çitlerle birleştir, katlı makas bariyerlerin arasından geç ve korkuluk bölümlerini ayrı ayrı boya.",
                        "Verbinde Schutzgitter mit Mauern und Zäunen, gehe zwischen gefalteten Scherensperren hindurch und streiche Geländerteile einzeln.",
                      )}
                    </p>
                  </div>
                </div>
                <div className="highlight">
                  <img
                    width="58"
                    height="58"
                    loading="lazy"
                    src={root + "icons/street_lamp.png"}
                    alt=""
                  />
                  <div>
                    <Link
                      to={
                        url("updates-27") +
                        ["#performance", "#performans", "#leistung"][l]
                      }
                    >
                      {t("Performance", "Performans", "Leistung")} →
                    </Link>
                    <p>
                      {t(
                        "Road placement and lighting updates are spread out, and identical road markings share geometry in memory.",
                        "Yol döşeme işi tiklere dağıtılıyor, aydınlatma güncellemeleri toplu işleniyor ve aynı çizgiler bellekte geometriyi paylaşıyor.",
                        "Der Straßenbau verteilt die Arbeit auf mehrere Ticks, Beleuchtungsänderungen werden gebündelt und gleiche Markierungen teilen sich Geometrie.",
                      )}
                    </p>
                  </div>
                </div>
                <Link className="releaseNotesLink" to={url("updates-27")}>
                  {t(
                    "Read the full release notes",
                    "Tüm yenilikleri oku",
                    "Alle Neuerungen lesen",
                  )}{" "}
                  →
                </Link>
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
