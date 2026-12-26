const apiRoot = "https://api.github.com";
export const repository = "destanunal/TrafficEngine-Wiki";
const repoApi = "/repos/" + repository;
export const locales = [
  {
    id: "tr",
    label: "Türkçe",
    folder: "i18n/tr/docusaurus-plugin-content-docs/current",
  },
  { id: "en", label: "English", folder: "docs" },
  {
    id: "de",
    label: "Deutsch",
    folder: "i18n/de/docusaurus-plugin-content-docs/current",
  },
] as const;

export function parse(source: string) {
  const lines = source.split("\n");
  const fields: { line: number; prefix: string; value: string }[] = [];
  let front = true;
  lines.forEach((s, line) => {
    if (front) {
      if (line && s === "---") front = false;
      return;
    }
    if (!s.trim() || /^\s*(?:<|import |export )/.test(s)) return;
    const prefix = s.match(/^(## |\d+\. |- )/)?.[0] || "";
    fields.push({ line, prefix, value: s.slice(prefix.length) });
  });
  return fields;
}
export function render(source: string, values: string[]) {
  const lines = source.split("\n");
  const fields = parse(source);
  if (values.length !== fields.length) throw Error("Rehber yapısı değişti.");
  fields.forEach(({ line, prefix, value }, i) => {
    const next = values[i];
    if (next === value) return;
    if (
      typeof next !== "string" ||
      !next.trim() ||
      /[<>{}\r\n]/.test(next) ||
      /^\s*(?:#|---|import\s|export\s|```)/.test(next) ||
      /\]\(\s*(?:javascript|data):/i.test(next)
    )
      throw Error(
        line +
          1 +
          ". satırı kontrol et. Boş alan, kod veya satır sonu kullanma.",
      );
    lines[line] = prefix + next;
  });
  return lines.join("\n");
}
export const pathFor = (id: string, i: number) =>
  locales[i].folder + "/" + id + ".mdx";
export const conflict =
  "Rehber değişmiş. Taslağını kopyalayıp sayfayı yenile ve güncel sürümle karşılaştır.";
export async function publish(
  id: string,
  original: string[],
  next: string[],
  token: string,
) {
  async function request(
    path: string,
    body?: object,
    method = body ? "POST" : "GET",
  ) {
    const res = await fetch(apiRoot + repoApi + path, {
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      method,
      body: body && JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
    });
    if (!res.ok)
      throw Error(
        [409, 422].includes(res.status)
          ? conflict
          : res.status === 401
            ? "Anahtar geçersiz veya süresi dolmuş."
            : "GitHub işlemi reddetti (" +
              res.status +
              "). TrafficEngine-Wiki için Contents yazma iznini kontrol et.",
      );
    return res.json();
  }
  const head = await request("/commits/main");
  const tree = await Promise.all(
    next.map(async (content, i) => {
      const path = pathFor(id, i);
      const file = await request("/contents/" + path + "?ref=" + head.sha);
      if (
        new TextDecoder()
          .decode(Uint8Array.from(atob(file.content), (s) => s.charCodeAt(0)))
          .replaceAll("\r", "") !== original[i]
      )
        throw Error(conflict);
      return { path, content, mode: "100644", type: "blob" };
    }),
  );
  const snapshot = await request("/git/trees", {
    base_tree: head.commit.tree.sha,
    tree,
  });
  const commit = await request("/git/commits", {
    message: "Update guide: " + id,
    parents: [head.sha],
    tree: snapshot.sha,
  });
  await request(
    "/git/refs/heads/main",
    { sha: commit.sha, force: false },
    "PATCH",
  );
  return commit.sha as string;
}

type Engine = {
  translate: (text: string) => Promise<string>;
  destroy: () => void;
};
type Factory = {
  create: (options: {
    sourceLanguage: string;
    targetLanguage: string;
  }) => Promise<Engine>;
};
export async function translateChanges(
  original: string[][],
  draft: string[][],
) {
  const factory = (window as unknown as { Translator?: Factory }).Translator;
  if (!factory)
    throw Error(
      "Otomatik çeviri için güncel masaüstü Chrome kullan. Dilersen dil sekmelerinden elle düzenleyebilirsin.",
    );
  const engines: Engine[] = [];
  const result = draft.map((values) => values.slice());
  try {
    const jobs = [
      ["tr", "en"],
      ["en", "de"],
    ].map(async ([sourceLanguage, targetLanguage]) => {
      const engine = await factory.create({ sourceLanguage, targetLanguage });
      engines.push(engine);
      return engine;
    });
    const ready = await Promise.allSettled(jobs);
    if (ready.some((r) => r.status === "rejected"))
      throw Error(
        "Chrome dil paketlerini açamadı. İnternet bağlantını ve Chrome çeviri ayarlarını kontrol et.",
      );
    const translators = await Promise.all(jobs);
    for (let i = 0; i < draft[0].length; i++) {
      if (draft[0][i] === original[0][i]) continue;
      for (const lang of [1, 2]) {
        const parts = result[lang - 1][i].split(
          /(`[^`]+`|\]\([^)]+\)|\*\*|\[|https?:\/\/\S+|Traffic Engine|Minecraft)/g,
        );
        for (let j = 0; j < parts.length; j += 2) {
          const text = parts[j].trim();
          if (!/\p{L}/u.test(text)) continue;
          const translated = await translators[lang - 1].translate(text);
          parts[j] = parts[j].replace(text, () => translated.trim());
        }
        result[lang][i] = parts.join("");
      }
    }
    return result;
  } finally {
    engines.forEach((e) => e.destroy());
  }
}
