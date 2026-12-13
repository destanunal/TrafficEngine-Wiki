import React, { useRef, useState } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { useLang, url } from "./shared";
import entries from "../data/kit.json";
const db: Record<string, [boolean, string, string, string]> =
  entries as unknown as typeof db;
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
type Spot = [number, number, string, string, string];
const maps: Record<string, Spot[]> = {
  construction: [
    [
      19,
      21,
      "Check both endpoints before building.",
      "İnşaattan önce iki uç noktasını kontrol et.",
      "Prüfe beide Endpunkte vor dem Bau.",
    ],
    [
      23,
      37,
      "Use the slider to change the width in blocks.",
      "Genişliği blok cinsinden sürgüyle değiştir.",
      "Ändere die Breite in Blöcken mit dem Regler.",
    ],
    [
      14,
      45,
      "Check whether existing blocks can be replaced.",
      "Mevcut blokların değiştirilebilip değiştirilemeyeceğini kontrol et.",
      "Prüfe, ob bestehende Blöcke ersetzt werden dürfen.",
    ],
    [
      77,
      81,
      "Review material counts before pressing Build.",
      "İnşa etmeden önce malzeme sayılarını kontrol et.",
      "Prüfe den Materialbedarf, bevor du den Bau startest.",
    ],
  ],
  stencil: [
    [
      37,
      25,
      "Start with a one-pixel pencil for narrow lines.",
      "İnce çizgiler için bir piksellik kalemle başla.",
      "Wähle für dünne Linien eine Strichbreite von einem Pixel.",
    ],
    [
      38,
      50,
      "Erase individual cells to separate touching lines.",
      "Bitişik çizgileri ayırmak için hücreleri sil.",
      "Radiere einzelne Zellen, um Linien voneinander zu trennen.",
    ],
    [
      15,
      83,
      "Import a PNG to start from an existing design.",
      "Mevcut tasarımdan başlamak için PNG içe aktar.",
      "Importiere eine PNG-Datei als Vorlage.",
    ],
  ],
  blueprint: [
    [
      9,
      86,
      "Select the corners first to enable the preview.",
      "Önizleme için önce köşeleri seç.",
      "Wähle zuerst die Ecken, um die Vorschau zu aktivieren.",
    ],
    [
      53,
      47,
      "Choose the direction in which copies repeat.",
      "Kopyaların sıralanacağı yönü seç.",
      "Wähle die Richtung für weitere Kopien.",
    ],
    [
      17,
      59,
      "Use empty areas only to protect existing builds.",
      "Yapıları korumak için yalnızca boş alana yerleştir.",
      "Beschränke die Platzierung zum Schutz vorhandener Bauten auf freie Flächen.",
    ],
    [
      89,
      74,
      "Set the number of copies and adjust their spacing on the left.",
      "Kopya sayısını ve soldan aralarındaki boşluğu ayarla.",
      "Stelle die Anzahl der Kopien und links den Abstand ein.",
    ],
  ],
  controller: [
    [
      17,
      34,
      "Switch the controller on for a live test.",
      "Canlı deneme için kontrolcüyü aç.",
      "Schalte die Steuerung für einen Test ein.",
    ],
    [
      17,
      47,
      "Open the schedule to add IDs and durations.",
      "Kimlik ve süre eklemek için programı aç.",
      "Öffne den Zeitplan und trage IDs und Zeiten ein.",
    ],
    [
      16,
      60,
      "Copy the configuration before applying it elsewhere.",
      "Başka yerde kullanmak için ayarları kopyala.",
      "Kopiere die Einstellungen für andere Steuerungen.",
    ],
  ],
  schedule: [
    [
      13,
      35,
      "Automatic mode calculates the red interval.",
      "Otomatik mod kırmızı süresini hesaplar.",
      "Der Automatikmodus berechnet das Rotintervall.",
    ],
    [
      75,
      46,
      "Set the yellow interval in seconds.",
      "Sarı süresini saniye cinsinden ayarla.",
      "Stelle die Gelbdauer in Sekunden ein.",
    ],
    [
      43,
      64,
      "ID 2 has ten seconds of green in this example.",
      "Bu örnekte 2 numaralı yönün yeşil süresi on saniye.",
      "ID 2 erhält in diesem Beispiel zehn Sekunden Grün.",
    ],
    [
      10,
      89,
      "Add another direction. Scroll within the list to revisit earlier rows.",
      "Yeni yön ekle. Önceki satırlar için listeyi kaydır.",
      "Füge eine Richtung hinzu. Scrolle für frühere Einträge durch die Liste.",
    ],
  ],
  warning: [
    [
      15,
      19,
      "Choose which lamp to recolor before using the palette.",
      "Paleti kullanmadan önce rengini değiştireceğin lambayı seç.",
      "Wähle vor dem Einfärben die gewünschte Lampe.",
    ],
    [
      86,
      46,
      "Choose Dual to configure the second lamp.",
      "İkinci lambayı ayarlamak için çift modu seç.",
      "Wähle zwei Lampen, um die zweite einzustellen.",
    ],
    [
      85,
      67,
      "Edit the order of flashes here.",
      "Yanıp sönme sırasını buradan düzenle.",
      "Bearbeite hier die Reihenfolge der Blinkschritte.",
    ],
    [
      51,
      77,
      "Set the time per step in milliseconds.",
      "Her adımın süresini milisaniye cinsinden ayarla.",
      "Stelle die Dauer pro Schritt in Millisekunden ein.",
    ],
  ],
  direction: [
    [
      24,
      31,
      "Enter a destination and optionally add a distance in km.",
      "Hedefi yaz ve istersen kilometre cinsinden mesafe ekle.",
      "Gib ein Ziel und bei Bedarf die Entfernung in Kilometern ein.",
    ],
    [
      31,
      60,
      "Each row has its own arrow selection.",
      "Her satırın okunu ayrı seç.",
      "Wähle pro Zeile einen eigenen Pfeil.",
    ],
    [
      72,
      40,
      "Check line lengths and directions in the preview before saving.",
      "Kaydetmeden önce önizlemede satır uzunluklarını ve yönleri kontrol et.",
      "Prüfe vor dem Speichern Zeilenlänge und Richtung.",
    ],
  ],
  displays: [
    [
      35,
      73,
      "Enter a hex code to reuse the same shade on several panels.",
      "Birden çok panelde aynı tonu kullanmak için renk kodunu gir.",
      "Verwende einen Hex-Farbwert für identische Farben auf mehreren Tafeln.",
    ],
    [
      59,
      34,
      "Use a single pixel for the tip of an arrow.",
      "Okun ucu için tek piksel kullan.",
      "Zeichne die Pfeilspitze mit einem Pixel.",
    ],
    [
      63,
      51,
      "Drag across the grid to draw. Use the eraser for gaps.",
      "Çizmek için ızgarada sürükle. Boşluklar için silgiyi kullan.",
      "Zeichne durch Ziehen im Raster und radiere Lücken aus.",
    ],
    [
      8,
      90,
      "Check that the panel is switched on.",
      "Panelin açık olduğunu kontrol et.",
      "Prüfe, ob die Tafel eingeschaltet ist.",
    ],
  ],
  workbench: [
    [
      20,
      21,
      "Insert the catalogue into this slot.",
      "Kataloğu bu yuvaya yerleştir.",
      "Lege den Katalog in dieses Feld.",
    ],
    [
      29,
      33,
      "Click the plus and choose the square shape.",
      "Artıya tıkla ve kare şekli seç.",
      "Klicke auf das Plus und wähle die quadratische Form.",
    ],
  ],
  parking: [
    [
      68,
      21,
      "Name the design so you can find it again.",
      "Tekrar bulmak için desene ad ver.",
      "Benenne den Entwurf, damit du ihn wiederfindest.",
    ],
    [
      29,
      53,
      "Fill the background blue before adding white pixels.",
      "Beyaz piksellerden önce zemini mavi doldur.",
      "Fülle den Hintergrund blau und zeichne dann weiße Pixel.",
    ],
    [
      73,
      40,
      "Choose white and set the pencil to four pixels for this P.",
      "Bu P için beyazı seç ve kalemi dört piksele ayarla.",
      "Wähle Weiß und stelle für das P eine Strichbreite von vier Pixeln ein.",
    ],
    [
      64,
      66,
      "Confirm with the green check mark to save to the catalogue.",
      "Kataloğa kaydetmek için yeşil onay işaretine bas.",
      "Speichere das Muster mit dem grünen Häkchen im Katalog.",
    ],
  ],
  catalogue: [
    [
      29,
      41,
      "Edit the selected pattern with the pencil.",
      "Seçili deseni kalemle düzenle.",
      "Bearbeite das gewählte Muster mit dem Stift.",
    ],
    [
      54,
      68,
      "Check the saved name under the preview.",
      "Önizleme altındaki kayıt adını kontrol et.",
      "Prüfe den gespeicherten Namen unter der Vorschau.",
    ],
    [
      63,
      69,
      "Use the arrows to browse saved patterns.",
      "Kayıtlı desenler arasında oklarla gez.",
      "Blättere mit den Pfeilen durch deine Muster.",
    ],
  ],
  brush: [
    [
      26,
      34,
      "Find a pattern by name or number.",
      "Deseni ad veya numarayla bul.",
      "Suche ein Muster nach Name oder Nummer.",
    ],
    [
      66,
      40,
      "Filter by category or open Favorites.",
      "Kategoriye göre süz veya favorileri aç.",
      "Filtere nach Kategorie oder öffne die Favoriten.",
    ],
    [
      69,
      60,
      "Verify the shape and save a favorite.",
      "Şekli doğrula ve favoriye ekle.",
      "Prüfe die Form und speichere das Muster als Favorit.",
    ],
    [
      31,
      72,
      "Set line and lane options.",
      "Çizgi ve şerit seçeneklerini ayarla.",
      "Stelle Linien und Fahrstreifen ein.",
    ],
    [
      43,
      72,
      "Choose a fill style and area shape.",
      "Dolgu stilini ve alan şeklini seç.",
      "Wähle Füllmuster und Flächenform.",
    ],
  ],
  signals: [
    [
      32,
      52,
      "Check the live lamp preview.",
      "Canlı lamba önizlemesini kontrol et.",
      "Prüfe die Vorschau der Ampel.",
    ],
    [
      63,
      39,
      "Turn the countdown on or off.",
      "Geri sayımı aç veya kapat.",
      "Schalte den Countdown ein oder aus.",
    ],
    [
      54,
      47,
      "Choose how many lamps appear.",
      "Lamba sayısını seç.",
      "Wähle die Anzahl der Lampen.",
    ],
    [
      47,
      61,
      "Open the custom icon editor.",
      "Özel simge düzenleyicisini aç.",
      "Öffne den Editor für eigene Symbole.",
    ],
    [
      70,
      29,
      "Choose local or controller operation.",
      "Yerel veya kontrolcüyle çalışmayı seç.",
      "Wähle den eigenen Zeitplan oder die zentrale Steuerung.",
    ],
  ],
  junction: [
    [
      55,
      33,
      "A signal suspended above the lane.",
      "Şeridin üzerinde asılı lamba.",
      "Eine Ampel hängt über dem Fahrstreifen.",
    ],
    [
      73,
      66,
      "A pedestrian request button beside the crossing.",
      "Geçidin yanındaki yaya istek düğmesi.",
      "Neben dem Überweg steht eine Anforderungstaste.",
    ],
    [
      39,
      76,
      "Check that markings line up with the curb.",
      "Çizgilerin bordürle hizasını kontrol et.",
      "Prüfe die Ausrichtung der Markierungen am Bordstein.",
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
          aria-label={
            zoom
              ? ["Close", "Kapat", "Schließen"][l]
              : ["Zoom", "Büyüt", "Vergrößern"][l]
          }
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
          {["Close", "Kapat", "Schließen"][l]} ×
        </button>
        {view(true)}
      </dialog>
    </figure>
  );
}
