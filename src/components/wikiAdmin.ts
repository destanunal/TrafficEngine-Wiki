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
type Locale = (typeof locales)[number];

async function api<T>(path: string, token: string, body?: object): Promise<T> {
  const response = await fetch(apiRoot + path, {
    method: body ? "PUT" : "GET",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + token,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body && { "Content-Type": "application/json" }),
    },
    cache: "no-store",
    body: body && JSON.stringify(body),
  });
  if (!response.ok) {
    const status = response.status;
    if (status === 401)
      throw new Error("GitHub anahtarı geçersiz veya süresi dolmuş.");
    if (status === 403 || status === 404)
      throw new Error(
        "GitHub erişime izin vermedi. Anahtarın wiki deposuna eriştiğini ve Contents yazma iznini kontrol et.",
      );
    if (status === 409)
      throw new Error(
        "Dosya GitHub’da değişmiş. Metni ayrı bir yere kopyala, sayfayı yeniden aç ve değişiklikleri karşılaştır.",
      );
    if (status === 422)
      throw new Error(
        "GitHub değişikliği kabul etmedi. Dosya değişmiş olabilir veya main dalında doğrudan yazma sınırlandırılmış olabilir.",
      );
    throw new Error("GitHub isteği tamamlanamadı (" + status + ").");
  }
  return response.json();
}

export async function identify(token: string) {
  const [account, repo] = await Promise.all([
    api<{ login: string }>("/user", token),
    api<{ permissions?: { push: boolean } }>(repoApi, token),
  ]);
  if (!repo.permissions?.push)
    throw new Error("Bu GitHub hesabının wiki deposunda yazma yetkisi yok.");
  return account.login;
}

export type Guide = { path: string; source: string; sha: string };
export async function readGuide(
  locale: Locale,
  id: string,
  token: string,
): Promise<Guide> {
  const path = locale.folder + "/" + id + ".mdx";
  const file = await api<{ sha: string; content: string; encoding: string }>(
    repoApi + "/contents/" + path + "?ref=main",
    token,
  );
  if (file.encoding !== "base64")
    throw new Error("Bu dosya düzenleyicide açılamadı.");
  const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, "")), (char) =>
    char.charCodeAt(0),
  );
  return { path, source: new TextDecoder().decode(bytes), sha: file.sha };
}

export async function saveGuide(
  guide: Guide,
  source: string,
  title: string,
  token: string,
) {
  const bytes = new TextEncoder().encode(source);
  const content = btoa(
    Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""),
  );
  return api<{ content: { sha: string }; commit: { html_url: string } }>(
    repoApi + "/contents/" + guide.path,
    token,
    {
      message: "Update wiki guide: " + title,
      sha: guide.sha,
      branch: "main",
      content,
    },
  );
}

export function splitGuide(source: string) {
  const frontMatter = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(source)?.[0] ?? "";
  return [
    frontMatter,
    ...source
      .slice(frontMatter.length)
      .split(/(\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*)/),
  ];
}

export function blockKind(text: string) {
  if (!text.trim() || /^(---|import\s|export\s|<|```)/.test(text.trimStart()))
    return "fixed";
  if (/^## .+$/.test(text.trim())) return "heading";
  return "text";
}

export function validateBlocks(original: string[], updated: string[]) {
  for (const [i, block] of original.entries()) {
    if (block === updated[i]) continue;
    const kind = blockKind(block);
    const next = updated[i].trim();
    if (
      kind === "fixed" ||
      !next ||
      /[{}<>]/.test(next) ||
      (kind === "heading"
        ? !/^## [^\r\n]+$/.test(next)
        : /(^|\n)(?:#|---|import\s|export\s|```)/.test(next))
    ) {
      throw new Error(
        "Bir alan boş veya desteklenmeyen biçim içeriyor. Mevcut başlıkları koru ve metinde HTML ya da kod kullanma.",
      );
    }
  }
}
