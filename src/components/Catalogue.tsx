import React, { useRef, useState } from "react";
import useIsBrowser from "@docusaurus/useIsBrowser";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { titles, url, norm, useLang } from "./shared";

import MaterialIcon, { name } from "./Materials";
import notes from "./notes.json";
import catalog from "../data/catalog.json";
const { entries, recipes, patterns } = catalog;
type Entry = (typeof entries)[number];
type Recipe = (typeof recipes)[number];
const db = new Map(entries.map((x) => [x.id, x]));
const link = (e: Entry) => url(e.block ? "blocks" : "items") + "?id=" + e.id;
const cats: Record<string, string[]> = {
  lines: ["Lines", "Çizgiler"],
  arrows: ["Arrows", "Oklar"],
  symbols: ["Symbols", "Simgeler"],
  letters: ["Letters", "Harfler"],
  numbers: ["Numbers", "Sayılar"],
};
const methods: Record<string, string[]> = {
  "minecraft:crafting_shaped": ["Shaped", "Şekilli"],
  "minecraft:crafting_shapeless": ["Shapeless", "Şekilsiz"],
  "minecraft:stonecutting": ["Stonecutter", "Taş kesici"],
  "trafficengine:damageable_item_recipe": [
    "Special · hammer loses 1 durability",
    "Özel · çekicin dayanıklılığı 1 azalır",
  ],
};
function RecipeGrid({ r }: { r: Recipe }) {
  const l = useLang(),
    root = useBaseUrl("/icons/"),
    stone = r.type === "minecraft:stonecutting";
  const [info, set] = useState("");
  function slot(ids: string[], index: number, count?: number) {
    return (
      <div className="slot" key={index}>
        {ids.filter(Boolean).map((id) => {
          const e = db.get(id.replace("trafficengine:", ""));
          const label = id.startsWith("#")
            ? (l ? "Malzeme grubu" : "Ingredient group") +
              " · " +
              name(id, l).slice(2) +
              " · " +
              id
            : (e ? e.name[l] : name(id, l)) + " · " + id;
          const props = {
            title: label,
            "aria-label": label,
            onFocus: () => set(label),
            onMouseEnter: () => set(label),
          };
          return e ? (
            <Link {...props} key={id} to={link(e)}>
              <img loading="lazy" alt={e.name[l]} src={root + e.id + ".png"} />
            </Link>
          ) : (
            <button {...props} key={id} onClick={() => set(label)}>
              <MaterialIcon id={id} />
              {id.startsWith("#") && <small>#</small>}
            </button>
          );
        })}
        {count && <strong>{count}</strong>}
      </div>
    );
  }
  return (
    <section className="craft">
      <b>{methods[r.type][l]}</b>{" "}
      <small>
        {r.loaders
          .map(
            (x) =>
              ({
                fabric: "Fabric",
                forge: "Forge",
                neoforge: "NeoForge",
                common: l ? "Ortak" : "Shared",
              })[x],
          )
          .join(" · ")}
      </small>
      <div className="bench">
        <div className={"grid9 " + (stone ? "one" : "")}>
          {Array.from({ length: stone ? 1 : 9 }, (_, i) =>
            slot(r.grid[i] || [], i),
          )}
        </div>
        <span>➜</span>
        {slot(["trafficengine:" + r.result], 9, r.count)}
      </div>
      <div className="readout" aria-live="polite">
        {info ||
          Array.from(new Set(r.grid.flat().filter(Boolean)))
            .map((i) => db.get(i.slice(14))?.name[l] || name(i, l))
            .join(" · ")}
      </div>
    </section>
  );
}
function RecordView({ e }: { e: Entry }) {
  const l = useLang(),
    root = useBaseUrl("/icons/"),
    dialog = useRef<HTMLDialogElement>(null);
  const all = recipes.filter((r) => r.result === e.id);
  const related = entries.filter(
    (x) => x.group === e.group && x !== e && !x.helper,
  );
  const red =
    /^(boom_barrier|hydraulic_bollard|pedestrian_railing_gate|warning_light|bus_shelter_door|traffic_light_controller)$/.test(
      e.id,
    );
  return (
    <section className="record">
      <div className="identity">
        {e.model && (
          <>
            <button
              className="enlarge"
              onClick={() => dialog.current?.showModal()}
            >
              <img
                width="94"
                height="94"
                alt={e.name[l]}
                src={root + e.id + ".png"}
              />
            </button>
            <dialog ref={dialog}>
              <button
                className="enlarge"
                onClick={() => dialog.current?.close()}
              >
                <img width="320" src={root + e.id + ".png"} alt={e.name[l]} />
              </button>
            </dialog>
          </>
        )}
        <div>
          <h2>{e.name[l]}</h2>
          {e.name[1 - l]}
          <br />
          <code>trafficengine:{e.id}</code>
        </div>
      </div>
      <p>
        <Link to={url(e.group)}>{titles[e.group][l]} →</Link>{" "}
        {red && " · " + (l ? "Kızıltaş" : "Redstone")}{" "}
        {e.color &&
          " · " + (l ? "Renkli blok kaydı" : "Color-enabled registry")}
      </p>
      <p>
        {
          ((notes as Record<string, string[]>)[e.id] || descriptions[e.group])[
            l
          ]
        }
      </p>
      {all.length ? (
        <div className="crafts">
          {all.map((r, i) => (
            <RecipeGrid key={e.id + i} r={r} />
          ))}
        </div>
      ) : (
        <p>
          {l ? "Kaynakta tarif bulunamadı." : "No recipe found in the source."}
        </p>
      )}
      {all.some((r) =>
        r.grid.some((slot) => slot.some((id) => id.startsWith("#"))),
      ) && (
        <small className="tagNote">
          <b>#</b>{" "}
          {l
            ? "Bu yuvada aynı etikete sahip herhangi bir malzemeyi kullanabilirsin. Görsel bir örnektir."
            : "Any item with the same tag fits this slot. The icon shows one example."}
        </small>
      )}
      {related.length > 0 && (
        <details>
          <summary>{l ? "İlgili kayıtlar" : "Related entries"}</summary>
          {related.map((x) => (
            <Link className="related" key={x.id} to={link(x)}>
              {x.name[l]}
            </Link>
          ))}
        </details>
      )}
    </section>
  );
}
const descriptions: Record<string, string[]> = {
  roads: [
    "Compare the matching road surface and slope before extending a section.",
    "Uzatmadan önce uyumlu yol yüzeyini ve eğimi karşılaştır.",
  ],
  shelter: [
    "Align modules along the sidewalk. Use a wrench on shared glass seams.",
    "Modülleri kaldırımla hizala. Cam birleşimlerinde anahtar kullan.",
  ],
  controller: [
    "Program the controller with a wrench and connect devices using the Linker.",
    "Kontrolcüyü anahtarla programla ve bağlayıcıyla cihazları bağla.",
  ],
  signals: [
    "Use a wrench on the desired face for symbols, timer and control mode.",
    "Simge, sayaç ve kontrol modu için ilgili yüzde anahtar kullan.",
  ],
  warning: [
    "Use a wrench to edit color, steps and activation.",
    "Renk, adımlar ve tetikleme için anahtar kullan.",
  ],
  lamps: [
    "Apply a schedule with the Street Lamp Configuration Card.",
    "Sokak lambası yapılandırma kartıyla program uygula.",
  ],
  blueprint: [
    "Right-click opposite corners to capture a structure, then air for layout.",
    "Yapı için karşı köşelere, düzen için havaya sağ tıkla.",
  ],
  poles: [
    "Leave room for the support and any overhead attachments.",
    "Destek ve üst donanımlar için boşluk bırak.",
  ],
  direction: [
    "Choose a readable size and check the sign from both approaches.",
    "Okunaklı boyut seç ve tabelayı iki yönden kontrol et.",
  ],
  displays: [
    "Open the device with a wrench to check its output.",
    "Çıktıyı kontrol etmek için cihazı anahtarla aç.",
  ],
  signs: [
    "Use the Pattern Catalogue to transfer a design from the workbench.",
    "Tasarımı çalışma masasından desen kataloğuyla aktar.",
  ],
  brush: [
    "Use dye on a placed bucket, then load the brush.",
    "Yerleştirilmiş kovaya boya ekleyip fırçayı doldur.",
  ],
  construction: [
    "Pick both endpoints, then right-click air to check width and materials.",
    "İki ucu seç ve genişlikle malzemeleri görmek için havaya sağ tıkla.",
  ],
  access: [
    "Check the clearance of moving parts before operating the barrier.",
    "Bariyeri çalıştırmadan hareketli parçaların alanını kontrol et.",
  ],
  tools: [
    "Use the wrench on devices and the hammer in asphalt recipes.",
    "Cihazlarda anahtarı, asfalt tariflerinde çekici kullan.",
  ],
  street: [
    "Check alignment at the edge of the lane before repeating a section.",
    "Bölümü tekrarlamadan şerit kenarındaki hizayı kontrol et.",
  ],
};
const recipeIds = new Set(recipes.map((r) => r.result));
const indexedPatterns = patterns.map((p, i) => ({
  ...p,
  i,
  search: norm(p.name.join(" ") + " " + cats[p.cat].join(" ")),
}));
export default function Catalogue({ mode }: { mode: string }) {
  const l = useLang(),
    root = useBaseUrl("/icons/"),
    location = useLocation();
  const [q, set] = useState(""),
    [group, choose] = useState("");
  const modal = useRef<HTMLDialogElement>(null),
    preview = useRef<HTMLImageElement>(null),
    patternRoot = useBaseUrl("/patterns/");
  const gallery = mode === "patterns",
    id = useIsBrowser() && new URLSearchParams(location.search).get("id"),
    selected = id && db.get(id);
  const list = gallery
    ? []
    : entries.filter((e) =>
        mode === "blocks"
          ? e.block
          : mode === "items"
            ? !e.helper
            : recipeIds.has(e.id),
      );
  const needle = norm(q.trim());
  const match = (s: string) => norm(s).includes(needle);
  const found = list.filter(
    (e) =>
      (!group || group === e.group) &&
      match(e.name.join(" ") + " trafficengine:" + e.id),
  );
  const rows = !gallery
    ? []
    : indexedPatterns.filter(
        (p) =>
          (!group || group === p.cat) &&
          (/^#?\d+$/.test(q)
            ? p.i === Number(q.replace("#", ""))
            : p.search.includes(needle)),
      );
  const label = l ? "Ad veya kimlik ara" : "Search by name or ID";
  return (
    <div>
      {selected && !gallery && (
        <>
          <Link to={url(mode)}>← {titles[mode][l]}</Link>
          <RecordView e={selected} />
        </>
      )}
      <div className="filters">
        <input
          aria-label={label}
          placeholder={label}
          type="search"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <select
          aria-label={l ? "Kategori" : "Category"}
          value={group}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">{l ? "Tüm kategoriler" : "All categories"}</option>
          {(gallery
            ? Object.keys(cats)
            : Array.from(new Set(list.map((e) => e.group)))
          ).map((k) => (
            <option key={k} value={k}>
              {(gallery ? cats : titles)[k][l]}
            </option>
          ))}
        </select>
        <output>{gallery ? rows.length : found.length}</output>
      </div>
      {gallery && (
        <dialog className="patternZoom" ref={modal}>
          <button className="closeZoom" onClick={() => modal.current?.close()}>
            {l ? "Kapat" : "Close"} ×
          </button>
          <img ref={preview} alt="" />
        </dialog>
      )}
      <div className={"tiles " + (gallery ? "patterns" : "")}>
        {gallery
          ? rows.map((p) => (
              <div key={p.id}>
                <button
                  className="enlarge"
                  onClick={() => {
                    if (!preview.current) return;
                    preview.current.src = patternRoot + p.id + ".png";
                    preview.current.alt = p.name[l];
                    modal.current?.showModal();
                  }}
                >
                  <img
                    loading="lazy"
                    width="76"
                    height="76"
                    src={patternRoot + p.id + ".png"}
                    alt={p.name[l]}
                  />
                </button>
                <b>#{p.i}</b> {p.name[l]}
              </div>
            ))
          : found.map((e) => (
              <Link key={e.id} to={url(mode) + "?id=" + e.id}>
                {e.model ? (
                  <img
                    width="64"
                    height="64"
                    loading="lazy"
                    src={root + e.id + ".png"}
                    alt=""
                  />
                ) : (
                  <span>◇</span>
                )}
                {e.name[l]}
              </Link>
            ))}
      </div>
    </div>
  );
}
