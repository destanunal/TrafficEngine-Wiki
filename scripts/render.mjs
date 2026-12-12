import fs from "node:fs";
import { PNG } from "pngjs";
const sides = {
  north: [0, 3, 2, 1],
  south: [5, 6, 7, 4],
  west: [4, 7, 3, 0],
  east: [1, 2, 6, 5],
  up: [3, 7, 6, 2],
  down: [4, 0, 1, 5],
};
// Representative material colours for vanilla references, without baking game textures into the site.
const materials = {
  gray_concrete: 0x373a3e,
  white_concrete: 0xcfd5d6,
  black_concrete: 0x080a0f,
  red_concrete: 0x8e2020,
  blue_concrete: 0x2c2e8f,
  light_blue_concrete: 0x2389c6,
  yellow_concrete: 0xf1af15,
  orange_concrete: 0xe06101,
  light_gray_concrete: 0x7d7d73,
  stone_bricks: 0x7a797a,
  ladder: 0x997442,
  polished_deepslate: 0x48484a,
  iron_block: 0xdcdcdc,
  smooth_stone: 0x9e9e9e,
  dark_oak_log: 0x3e2f1c,
  stripped_dark_oak_log: 0x604c31,
  stripped_oak_log: 0xb19157,
  stripped_spruce_log: 0x735433,
  terracotta: 0x985e44,
  lapis_block: 0x1e4394,
  white_wool: 0xe9ecec,
};
const rgb = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
// Defaults from Constants, ConcreteBarrierBlock, WarningLightSettings,
// RoadSignGraphics and the two writable sign blocks in the reviewed release.
function tintFor(id, t, index) {
  if (index === 110 && t.endsWith("/road_sign_white")) return rgb(0x176b48);
  if (index !== 0) return null;
  if (t.includes("marker_plastic")) return rgb(0xff630e);
  const color = {
    guardrail: 0x828282,
    concrete_barrier: 0xababab,
    warning_light: 0xffaa00,
    street_sign: 0x194f74,
    house_number_sign: 0xfff4db,
  }[id];
  return color ? rgb(color) : null;
}
const tex = new Map();
function rotate(p, { origin, axis, angle }) {
  const i = ("xyz".indexOf(axis) + 1) % 3,
    j = (i + 1) % 3,
    a = (angle * Math.PI) / 180;
  const x = p[i] - origin[i],
    y = p[j] - origin[j];
  p[i] = origin[i] + x * Math.cos(a) - y * Math.sin(a);
  p[j] = origin[j] + x * Math.sin(a) + y * Math.cos(a);
}
export function render(root, id, out) {
  const read = (name) =>
    JSON.parse(fs.readFileSync(root + "/models/" + name + ".json"));
  // Selection cells have no inventory model. Show the arm or owning display.
  const source =
    id === "boom_barrier_part"
      ? "block/boom_barrier_arm"
      : id === "led_device_part"
        ? "item/traffic_display"
        : "item/" + id;
  if (!fs.existsSync(root + "/models/" + source + ".json")) return null;
  let m = read(source),
    names = [m.parent || source];
  while (m.parent?.startsWith("trafficengine:")) {
    const parent = read(m.parent.slice(14));
    m = {
      ...parent,
      ...m,
      parent: parent.parent,
      textures: { ...parent.textures, ...m.textures },
    };
  }
  const path = (t) => root + "/textures/" + t.slice(14) + ".png";
  if (m.textures?.layer0?.startsWith("trafficengine:") && !m.elements) {
    fs.copyFileSync(path(m.textures.layer0), out);
    return m.textures.layer0;
  }
  if (m.parent?.includes("cube_"))
    m.elements = [
      {
        from: [0, 0, 0],
        to: [16, 16, 16],
        faces: Object.fromEntries(
          Object.keys(sides).map((k) => [
            k,
            {
              texture: m.textures.all
                ? "#all"
                : k === "up"
                  ? "#top"
                  : k === "down"
                    ? "#bottom"
                    : "#side",
            },
          ]),
        ),
      },
    ];
  // Sample catalogue designs on the dynamic, otherwise blank circular sign faces.
  if (id === "traffic_sign" || id === "double_traffic_sign") {
    const z = Math.min(...m.elements.map((e) => e.from[2])) - 0.01;
    m.elements.push({
      from: [0, 0, z],
      to: [16, 16, z],
      faces: {
        north: {
          texture:
            "trafficengine:block/sign/circle/" +
            (id === "traffic_sign" ? "circle1" : "circle2"),
        },
      },
    });
  }
  const faces = [];
  for (const e of m.elements || []) {
    const p = [0, 1, 3, 2, 4, 5, 7, 6].map((n) => {
      const v = e.from.map((x, i) => (n & (1 << i) ? e.to[i] : x));
      if (e.rotation) rotate(v, e.rotation);
      const [x, y, z] = v;
      return [
        x * 0.84 + z * 0.54,
        -y * 0.88 + (x * 0.54 - z * 0.84) * 0.47,
        x * 0.54 - z * 0.84 + y * 0.535,
      ];
    });
    for (const [side, f] of Object.entries(e.faces)) {
      let t = f.texture;
      for (let k = 0; k < 8 && t?.startsWith("#"); k++)
        t = m.textures[t.slice(1)];
      if (!t) continue;
      if (!tex.has(t))
        tex.set(
          t,
          t.startsWith("trafficengine:") && fs.existsSync(path(t))
            ? PNG.sync.read(fs.readFileSync(path(t)))
            : null,
        );
      const verts = f.trafficengine_data?.vertices;
      const quad = verts
        ? [0, 3, 6, 9].map((i) => {
            const [x, y, z] = verts.slice(i, i + 3);
            return [
              x * 0.84 + z * 0.54,
              -y * 0.88 + (x * 0.54 - z * 0.84) * 0.47,
              x * 0.54 - z * 0.84 + y * 0.535,
            ];
          })
        : sides[side].map((i) => p[i]);
      for (let r = 0; r < (f.rotation || 0); r += 90) quad.unshift(quad.pop());
      for (const tri of [
        [0, 1, 3],
        [2, 3, 1],
      ])
        faces.push({
          quad: tri.map((i) => quad[i]),
          reverse: tri[0] === 2,
          tint: tintFor(id, t, f.tintindex),
          uv: f.uv || [0, 0, 16, 16],
          img: tex.get(t),
          shade: { up: 1, north: 0.88, east: 0.7 }[side] || 0.65,
          t,
        });
    }
  }
  if (!faces.length) return null;
  const pts = faces.flatMap((f) => f.quad),
    low = [0, 1].map((i) => Math.min(...pts.map((p) => p[i]))),
    span = low.map((x, i) => Math.max(...pts.map((p) => p[i])) - x);
  const size = 128,
    scale = 122 / Math.max(...span),
    png = new PNG({ width: size, height: size }),
    depth = new Float32Array(size * size).fill(-Infinity);
  for (const p of new Set(pts))
    for (let i = 0; i < 2; i++)
      p[i] = 64 + (p[i] - low[i] - span[i] / 2) * scale;
  for (const {
    quad,
    reverse,
    tint,
    uv: [u, v, U, V],
    img,
    shade,
    t,
  } of faces) {
    const [a, b, d] = quad,
      B = b.map((x, i) => x - a[i]),
      D = d.map((x, i) => x - a[i]),
      det = B[0] * D[1] - B[1] * D[0];
    if (Math.abs(det) < 0.01) continue;
    const [xs, ys] = [0, 1].map((i) => quad.map((p) => p[i]));
    const fallback = rgb(materials[t.split("/").pop()] ?? 0x54585b);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++)
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let s = ((x + 0.5 - a[0]) * D[1] - (y + 0.5 - a[1]) * D[0]) / det,
          h = ((y + 0.5 - a[1]) * B[0] - (x + 0.5 - a[0]) * B[1]) / det;
        if (s < 0 || s + h > 1.00001 || h < 0) continue;
        const z = a[2] + s * B[2] + h * D[2],
          i = y * size + x;
        if (z < depth[i]) continue;
        if (reverse) {
          s = 1 - s;
          h = 1 - h;
        }
        const sample = (c, w) => ((Math.floor((c * w) / 16) % w) + w) % w;
        const j = img
          ? 4 *
            (sample(u + (U - u) * h, img.width) +
              sample(V + (v - V) * s, img.height) * img.width)
          : 0;
        if (img && img.data[j + 3] === 0) continue;
        depth[i] = z;
        for (let k = 0; k < 3; k++)
          png.data[4 * i + k] =
            shade *
            (tint ? tint[k] / 255 : 1) *
            (img ? img.data[j + k] : fallback[k]);
        png.data[4 * i + 3] = img ? img.data[j + 3] : 255;
      }
  }
  // The edge is rendered dynamically by RoadSignSurface in game.
  if (id.endsWith("direction_sign")) {
    const covered = (i) => png.data[4 * i + 3] > 0;
    for (let i = 0; i < size * size; i++) {
      if (
        covered(i) &&
        [2, -2, size * 2, -size * 2].some((d) => !covered(i + d))
      )
        png.data.set([168, 180, 188], 4 * i);
    }
  }
  fs.writeFileSync(out, PNG.sync.write(png));
  return names[0];
}
