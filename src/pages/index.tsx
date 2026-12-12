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
    "Roads & markings",
    "Yollar ve çizgiler",
    "Surfaces, lanes and curves",
    "Yüzeyler, şeritler ve virajlar",
  ],
  [
    "signals",
    "traffic_light",
    "Traffic lights",
    "Trafik lambaları",
    "Signals, timing and controllers",
    "Sinyaller, süreler ve kontrolcüler",
  ],
  [
    "signs",
    "highway_direction_sign",
    "Signs & displays",
    "Tabelalar ve ekranlar",
    "Custom signs and LED panels",
    "Özel levhalar ve LED paneller",
  ],
  [
    "street",
    "traffic_cone",
    "Street infrastructure",
    "Sokak donanımları",
    "Bus stops, lighting and barriers",
    "Duraklar, aydınlatma ve bariyerler",
  ],
  [
    "tools",
    "paint_brush",
    "Tools & building",
    "Aletler ve inşaat",
    "Painting, editing and blueprints",
    "Boyama, düzenleme ve planlar",
  ],
  [
    "recipes",
    "traffic_light_controller",
    "Crafting recipes",
    "Üretim tarifleri",
    "Materials, grids and outputs",
    "Malzemeler, tarifler ve sonuçlar",
  ],
];
export default function Home() {
  const l = useLang(),
    root = useBaseUrl("/"),
    t = (a: string, b: string) => (l ? b : a);
  const description = t(
    "Traffic Engine brings roads, working traffic lights, signs and city infrastructure to Minecraft.",
    "Traffic Engine ile Minecraft’a yollar, çalışan trafik lambaları, tabelalar ve şehir altyapısı ekle.",
  );
  return (
    <Layout
      title={t("Build your city, your way.", "Şehrini kendi tarzında kur.")}
      description={description}
    >
      <main className="home">
        <section className="mast">
          <div className="scene">
            <img
              src={root + "junction.png"}
              alt={t("Traffic Engine intersection", "Traffic Engine kavşağı")}
            />
          </div>
          <div className="inside">
            <div className="eyebrow">
              <i /> TRAFFIC ENGINE <span>/</span>{" "}
              {t("OFFICIAL WIKI", "RESMÎ WİKİ")} <span>v{release.version}</span>
            </div>
            <h1>
              {t("Build your city,", "Şehrini")}{" "}
              <em>{t("your way.", "kendi tarzında kur.")}</em>
            </h1>
            <p>{description}</p>
            <div className="actions">
              <Link to={url("intro")}>{t("Get Started", "Başla")} ↗</Link>
              <a href={download}>{t("Download Mod", "Modu indir")} ↓</a>
              <Link to={url("blocks")}>
                {t("Browse All Blocks", "Tüm blokları gör")} →
              </Link>
            </div>
          </div>
        </section>
        <div className="inside">
          <div className="explore">
            <h2>{t("Explore the wiki", "Vikiyi keşfet")}</h2>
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
                  <b>{row[2 + l]}</b>
                  <small>{row[4 + l]}</small>
                </div>
                <span>›</span>
              </Link>
            ))}
          </div>
          <div className="news">
            <section>
              <h2>{t("Popular guides", "Popüler rehberler")}</h2>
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
                {t("New in", "Yenilikler")} v{release.version}
              </h2>
              <article>
                <img
                  width="92"
                  loading="lazy"
                  src={root + "icons/bus_shelter_bench.png"}
                  alt=""
                />
                <Link to={url("shelter")}>{titles.shelter[l]} →</Link>
                <p>
                  {t(
                    "Combine glass walls, paired sliding doors and extendable benches under a modular roof.",
                    "Cam duvarları, çift sürgülü kapıları ve uzatılabilir bankları modüler bir çatı altında birleştir.",
                  )}
                </p>
                <Link to={url("brush")}>
                  {t("Road painting", "Yol boyama")} →
                </Link>
                <p>
                  {t(
                    "Copy custom markings, paint over solid colors and try two new side T connections.",
                    "Özel çizgileri kopyala, düz renk üzerine boya ve iki yeni yan T bağlantısını dene.",
                  )}
                </p>
                <Link to={url("patterns")}>{titles.patterns[l]} →</Link>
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
