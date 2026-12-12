import React from "react";
const tr: Record<string, string> = Object.fromEntries(
  "white_dye:Beyaz boya,iron_ingot:Demir külçesi,paper:Kâğıt,lapis_lazuli:Lapis lazuli,redstone:Kızıltaş,orange_concrete:Turuncu beton,red_dye:Kırmızı boya,iron_nugget:Demir parçası,glass_pane:İnce cam,spruce_slab:Ladin basamak,smooth_stone_slab:Düzgün taş basamak,book:Kitap,black_dye:Siyah boya,dirt:Toprak,green_dye:Yeşil boya,piston:Piston,redstone_lamp:Kızıltaş lambası,cobblestone:Kırık taş,flint:Çakmak taşı,stick:Çubuk,iron_bars:Demir parmaklık,sand:Kum,bone_meal:Kemik tozu,yellow_dye:Sarı boya,comparator:Karşılaştırıcı,smooth_stone:Düzgün taş,glowstone_dust:Işık taşı tozu,gravel:Çakıl,quartz:Kuvars,stone_brick_wall:Taş tuğla duvar,ladder:Merdiven,iron_trapdoor:Demir tuzak kapısı,feather:Tüy,bucket:Kova,glow_ink_sac:Parlayan mürekkep kesesi,glowstone:Işık taşı,iron_block:Demir bloğu,copper_ingot:Bakır külçesi,red_stained_glass_pane:Kırmızı ince cam,yellow_stained_glass_pane:Sarı ince cam,green_stained_glass_pane:Yeşil ince cam,redstone_torch:Kızıltaş meşalesi,gold_ingot:Altın külçesi,repeater:Yineleyici,gold_nugget:Altın parçası,light_weighted_pressure_plate:Hafif ağırlıklı basınç plakası,flower_pot:Saksı,coals:Kömürler,logs:Kütükler,wooden_slabs:Ahşap basamaklar"
    .split(",")
    .map((x) => x.split(":")),
);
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
    (id.startsWith("#") ? "# " : "") + ((l && tr[m]) || m.replaceAll("_", " "))
  );
}
export default function SymbolIcon({ id }: { id: string }) {
  const m = material(id);
  const fill =
    (
      [
        [/red/, "#d52629"],
        [/gold|yellow|glowstone/, "#ffd343"],
        [/green/, "#6fbe42"],
        [/glass|ink/, "#a4e9ee"],
        [/lapis/, "#3365db"],
        [/black|coals|flint/, "#434554"],
        [/stick|log|wood|spruce|book|ladder|dirt/, "#ad794a"],
        [/sand/, "#ebd696"],
        [/copper|pot|orange/, "#ef8542"],
        [/stone|gravel/, "#999895"],
      ] as const
    ).find(([r]) => r.test(m))?.[1] || "#e3e4e6";
  const path = /ingot/.test(m)
    ? "M1 9L9 3H14L15 7L7 13H2Z"
    : /stick|torch|feather/.test(m)
      ? "M1 13L13 1L15 3L3 15Z"
      : /pane|paper|book|bars|ladder/.test(m)
        ? "M3 5L13 1V11L3 15Z"
        : /dye|nugget|coal|dust|redstone$|meal|lapis|flint|quartz/.test(m)
          ? "M2 9H4V5H7V2H11V6H13V9H15V12H11V14H5V12H2Z"
          : /slab|plate|comparator|repeater|trapdoor/.test(m)
            ? "M1 8L8 5L15 8V11L8 14L1 11Z"
            : "M1 4L8 1L15 4V12L8 15L1 12Z";
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      <path d={path} fill={fill} stroke="#303038" />
      <path d="M5 7L10 4" stroke="white" opacity=".7" />
      <path d="M5 11L12 8" stroke="black" opacity=".22" />
    </svg>
  );
}
