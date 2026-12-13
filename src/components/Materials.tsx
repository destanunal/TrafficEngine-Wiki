import React from "react";
const tr: Record<string, string> = Object.fromEntries(
  "white_dye:Beyaz boya,iron_ingot:Demir külçesi,paper:Kâğıt,lapis_lazuli:Lapis lazuli,redstone:Kızıltaş,orange_concrete:Turuncu beton,red_dye:Kırmızı boya,iron_nugget:Demir parçası,glass_pane:İnce cam,spruce_slab:Ladin basamak,smooth_stone_slab:Düzgün taş basamak,book:Kitap,black_dye:Siyah boya,dirt:Toprak,green_dye:Yeşil boya,piston:Piston,redstone_lamp:Kızıltaş lambası,cobblestone:Kırık taş,flint:Çakmak taşı,stick:Çubuk,iron_bars:Demir parmaklık,sand:Kum,bone_meal:Kemik tozu,yellow_dye:Sarı boya,comparator:Karşılaştırıcı,smooth_stone:Düzgün taş,glowstone_dust:Işık taşı tozu,gravel:Çakıl,quartz:Kuvars,stone_brick_wall:Taş tuğla duvar,ladder:Merdiven,iron_trapdoor:Demir tuzak kapısı,feather:Tüy,bucket:Kova,glow_ink_sac:Parlayan mürekkep kesesi,glowstone:Işık taşı,iron_block:Demir bloğu,copper_ingot:Bakır külçesi,red_stained_glass_pane:Kırmızı ince cam,yellow_stained_glass_pane:Sarı ince cam,green_stained_glass_pane:Yeşil ince cam,redstone_torch:Kızıltaş meşalesi,gold_ingot:Altın külçesi,repeater:Yineleyici,gold_nugget:Altın parçası,light_weighted_pressure_plate:Hafif ağırlıklı basınç plakası,flower_pot:Saksı,coals:Kömürler,logs:Kütükler,wooden_slabs:Ahşap basamaklar"
    .split(",")
    .map((x) => x.split(":")),
);
const de: Record<string, string> = {
  white_dye: "Weißer Farbstoff",
  iron_ingot: "Eisenbarren",
  paper: "Papier",
  lapis_lazuli: "Lapislazuli",
  redstone: "Redstone-Staub",
  orange_concrete: "Oranger Beton",
  red_dye: "Roter Farbstoff",
  iron_nugget: "Eisenklumpen",
  glass_pane: "Glasscheibe",
  spruce_slab: "Fichtenholzstufe",
  smooth_stone_slab: "Glatte Steinstufe",
  book: "Buch",
  black_dye: "Schwarzer Farbstoff",
  dirt: "Erde",
  green_dye: "Grüner Farbstoff",
  piston: "Kolben",
  redstone_lamp: "Redstone-Lampe",
  cobblestone: "Bruchstein",
  flint: "Feuerstein",
  stick: "Stock",
  iron_bars: "Eisengitter",
  sand: "Sand",
  bone_meal: "Knochenmehl",
  yellow_dye: "Gelber Farbstoff",
  comparator: "Redstone-Komparator",
  smooth_stone: "Glatter Stein",
  glowstone_dust: "Glowstonestaub",
  gravel: "Kies",
  quartz: "Netherquarz",
  stone_brick_wall: "Steinziegelmauer",
  ladder: "Leiter",
  iron_trapdoor: "Eisenfalltür",
  feather: "Feder",
  bucket: "Eimer",
  glow_ink_sac: "Leuchttintenbeutel",
  glowstone: "Glowstone",
  iron_block: "Eisenblock",
  copper_ingot: "Kupferbarren",
  red_stained_glass_pane: "Rote Glasscheibe",
  yellow_stained_glass_pane: "Gelbe Glasscheibe",
  green_stained_glass_pane: "Grüne Glasscheibe",
  redstone_torch: "Redstone-Fackel",
  gold_ingot: "Goldbarren",
  repeater: "Redstone-Verstärker",
  gold_nugget: "Goldklumpen",
  light_weighted_pressure_plate: "Feinwägeplatte",
  flower_pot: "Blumentopf",
  coals: "Kohle",
  logs: "Stämme",
  wooden_slabs: "Holzstufen",
};
const tags: Record<string, string> = {
  gravels: "gravel",
  sands: "sand",
  "rods/wooden": "stick",
  feathers: "feather",
  "dusts/glowstone": "glowstone_dust",
  "dusts/redstone": "redstone",
  "glass_panes/colorless": "glass_pane",
  "dyes/red": "red_dye",
};
export function material(id: string) {
  const key = id.split(":")[1];
  return (
    tags[key] ||
    key
      .replace(/^ingots\/(.*)/, "$1_ingot")
      .replace(/^nuggets\/(.*)/, "$1_nugget")
      .replace(/^glass_panes\/(.*)/, "$1_stained_glass_pane")
  );
}
export function name(id: string, l: number) {
  const m = material(id);
  return (
    (id.startsWith("#") ? "# " : "") +
    ((l === 2 ? de[m] : l === 1 ? tr[m] : undefined) || m.replaceAll("_", " "))
  );
}
const examples: Record<string, string> = {
  coals: "coal",
  logs: "oak_log",
  wooden_slabs: "oak_slab",
};
export default function MaterialIcon({ id }: { id: string }) {
  const m = material(id),
    item = examples[m] ?? m;
  const [missing, fail] = React.useState(false);
  return missing ? (
    <span className="missingMaterial">
      {item
        .split("_")
        .map((w) => w[0])
        .join("")
        .toUpperCase()}
    </span>
  ) : (
    <img
      src={"https://mcitemgallery.com/images-v2/1.21.1/" + item + ".png"}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      alt=""
      onError={() => fail(true)}
    />
  );
}
