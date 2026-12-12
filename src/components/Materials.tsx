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
