import React, { useRef, useState } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { useLang, url } from "./shared";
import entries from "../data/kit.json";
const db: Record<string, [boolean, string, string]> = entries as any;
export default function Kit({ ids }: { ids: string }) {
  const l = useLang(),
    root = useBaseUrl("/icons/");
  return (
    <div className="kit">
      {ids.split(" ").map((id) => (
        <Link key={id} to={url(db[id][0] ? "blocks" : "items") + "?id=" + id}>
          <img
            width="36"
            height="36"
            alt=""
            loading="lazy"
            src={root + id + ".png"}
          />
          {db[id][1 + l]}
        </Link>
      ))}
    </div>
  );
}
type Spot = [number, number, string, string];
const maps: Record<string, Spot[]> = {
  brush: [
    [
      26,
      34,
      "Find a pattern by name or number.",
      "Deseni ad veya numarayla bul.",
    ],
    [
      66,
      40,
      "Filter by category or open Favorites.",
      "Kategoriye göre süz veya favorileri aç.",
    ],
    [
      69,
      60,
      "Verify the shape and save a favorite.",
      "Şekli doğrula ve favoriye ekle.",
    ],
    [
      31,
      72,
      "Set line and lane options.",
      "Çizgi ve şerit seçeneklerini ayarla.",
    ],
    [
      43,
      72,
      "Choose a fill style and area shape.",
      "Dolgu stilini ve alan şeklini seç.",
    ],
  ],
  signals: [
    [
      32,
      52,
      "Check the live lamp preview.",
      "Canlı lamba önizlemesini kontrol et.",
    ],
    [63, 39, "Turn the countdown on or off.", "Geri sayımı aç veya kapat."],
    [54, 47, "Choose how many lamps appear.", "Lamba sayısını seç."],
    [47, 61, "Open the custom icon editor.", "Özel simge düzenleyicisini aç."],
    [
      70,
      29,
      "Choose local or controller operation.",
      "Yerel veya kontrolcüyle çalışmayı seç.",
    ],
  ],
  junction: [
    [
      55,
      33,
      "A signal suspended above the lane.",
      "Şeridin üzerinde asılı lamba.",
    ],
    [
      73,
      66,
      "A pedestrian request button beside the crossing.",
      "Geçidin yanındaki yaya istek düğmesi.",
    ],
    [
      39,
      76,
      "Check that markings line up with the curb.",
      "Çizgilerin bordürle hizasını kontrol et.",
    ],
  ],
};
export function Figure({
  file,
  alt,
  points = maps[file] || [],
}: {
  file: string;
  alt: string;
  points?: Spot[];
}) {
  const l = useLang(),
    ref = useRef<HTMLDialogElement>(null),
    [active, select] = useState(0);
  const src = useBaseUrl("/" + file + ".png");
  const view = (zoom: boolean) => (
    <>
      <div className="picture">
        <button
          className="enlarge"
          aria-label={zoom ? (l ? "Kapat" : "Close") : l ? "Büyüt" : "Zoom"}
          onClick={() =>
            zoom ? ref.current?.close() : ref.current?.showModal()
          }
        >
          <img loading="lazy" src={src} alt={alt} />
        </button>
        {points.map(([x, y, ...text], i) => (
          <button
            key={i}
            aria-label={text[l]}
            aria-pressed={i === active}
            className="spot"
            style={{ top: y + "%", left: x + "%" }}
            onClick={() => select(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      {points.length > 0 && (
        <div className="caption" aria-live="polite">
          <b>{active + 1}</b> {points[active][2 + l]}
        </div>
      )}
    </>
  );
  return (
    <figure>
      {view(false)}
      <dialog ref={ref}>
        <button className="closeZoom" onClick={() => ref.current?.close()}>
          {l ? "Kapat" : "Close"} ×
        </button>
        {view(true)}
      </dialog>
    </figure>
  );
}
