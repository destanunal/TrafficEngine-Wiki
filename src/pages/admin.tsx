import React, { useEffect, useState } from "react";
import Layout from "@theme/Layout";
import Head from "@docusaurus/Head";
import useBaseUrl from "@docusaurus/useBaseUrl";
import groups from "../../navigation.json";
import {
  parse,
  render,
  locales,
  translateChanges,
  publish,
  repository,
} from "../components/wikiAdmin";
import release from "../../release.json";

const pages: Record<string, string[]> = Object.assign(
  {},
  ...groups.map((g) => g.pages),
);
const labels = [1, 0, 2];
const values = (sources: string[]) =>
  sources.map((s) => parse(s).map((f) => f.value));
const key = (id: string) => "wiki-draft:" + id;
function formatted(text: string) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g)
    .map((part, i) =>
      i % 2 === 0 ? (
        part
      ) : part.startsWith("[") ? (
        <span key={i} className="adminLinkPreview">
          {part.slice(1, part.indexOf("]"))}
        </span>
      ) : part.startsWith("*") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        <code key={i}>{part.slice(1, -1)}</code>
      ),
    );
}
export default function Admin() {
  const base = useBaseUrl("/", { forcePrependBaseUrl: true }).replace(
    /\/(tr|de)\/$/,
    "/",
  );
  const [id, select] = useState("intro"),
    [query, search] = useState(""),
    [lang, switchLang] = useState(0);
  const [source, setSource] = useState<string[]>([]),
    [draft, setDraft] = useState<string[][]>([]);
  const [view, show] = useState("edit"),
    [busy, wait] = useState(""),
    [error, warn] = useState(""),
    [token, auth] = useState(""),
    [saved, notify] = useState("");
  const [local, setLocal] = useState(false),
    [sync, setSync] = useState(true),
    [cache, setCache] = useState<Record<string, string[]>>({});
  const [translated, mark] = useState("");
  const original = values(source);
  const changed = draft.map(
    (fields, l) => fields.filter((v, i) => v !== original[l][i]).length,
  );
  const dirty = changed.some(Boolean);
  const need =
    sync && changed[0] > 0 && translated !== JSON.stringify(draft[0]);
  const fields = source.length ? parse(source[lang]) : [];
  const visible = Object.keys(pages).filter((p) =>
    pages[p]
      .join(" ")
      .toLocaleLowerCase("tr")
      .includes(query.toLocaleLowerCase("tr")),
  );
  useEffect(() => {
    const local =
      location.hostname === "127.0.0.1" && location.search === "?local";
    setLocal(local);
    let active = true;
    wait("Rehber açılıyor…");
    warn("");
    notify("");
    show("edit");
    setSource([]);
    setDraft([]);
    mark("");
    async function load() {
      const sources: string[] =
        cache[id] ||
        (await fetch(local ? "/guide/" + id : base + "editor/" + id + ".json", {
          cache: "no-store",
        }).then((r) => r.json()));
      if (!active) return;
      const parsed = sources.map(parse);
      if (
        parsed.length !== 3 ||
        parsed.some(
          (rows) =>
            !rows.length ||
            rows.length !== parsed[0].length ||
            rows.some((r, i) => r.prefix !== parsed[0][i].prefix),
        )
      )
        throw Error("Dil alanları eşleşmiyor.");
      setSource(sources);
      setDraft(values(sources));
      const stored = localStorage.getItem(key(id));
      if (stored) {
        const data = JSON.parse(stored);
        if (JSON.stringify(data.source) === JSON.stringify(sources)) {
          setDraft(data.draft);
          mark(data.translated);
          notify("Taslak geri yüklendi.");
        } else warn("Bu rehber değişmiş. Eski taslağı görmek için indir.");
      }
    }
    load()
      .catch((e) => active && warn(e.message))
      .finally(() => active && wait(""));
    return () => {
      active = false;
    };
  }, [id, base]);
  useEffect(() => {
    if (!dirty) {
      if (source.length) {
        const existing = localStorage.getItem(key(id));
        if (
          existing &&
          JSON.stringify(JSON.parse(existing).source) === JSON.stringify(source)
        )
          localStorage.removeItem(key(id));
      }
      return;
    }
    const save = () => {
      try {
        localStorage.setItem(
          key(id),
          JSON.stringify({ source, draft, translated }),
        );
      } catch {
        warn("Tarayıcı taslağı saklayamadı.");
      }
    };
    const timer = setTimeout(save, 350);
    window.addEventListener("pagehide", save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", save);
    };
  }, [draft, translated, dirty, source, id]);
  async function run(label: string, fn: () => Promise<void>) {
    wait(label);
    warn("");
    notify("");
    try {
      await fn();
    } catch (e) {
      warn(e instanceof Error ? e.message : "İşlem tamamlanamadı.");
    } finally {
      wait("");
    }
  }
  function open(p: string) {
    if (p === id) return;
    if (dirty)
      localStorage.setItem(
        key(id),
        JSON.stringify({ source, draft, translated }),
      );
    select(p);
    switchLang(0);
    window.scrollTo(0, 0);
  }
  function review() {
    void run(
      "Çeviriler hazırlanıyor. İlk kullanımda Chrome dil paketlerini indirir…",
      async () => {
        source.forEach((s, l) => render(s, draft[l]));
        if (need) {
          if (
            [1, 2].some((l) =>
              draft[l].some(
                (v, i) =>
                  original[0][i] !== draft[0][i] && original[l][i] !== v,
              ),
            ) &&
            !confirm(
              "Değişen Türkçe satırların önceki çevirileri yenilensin mi?",
            )
          )
            return;
          const updated = await translateChanges(original, draft);
          source.forEach((s, l) => render(s, updated[l]));
          setDraft(updated);
          mark(JSON.stringify(draft[0]));
        }
        show("review");
        window.scrollTo(0, 0);
      },
    );
  }
  function send() {
    void run("Yayına gönderiliyor…", async () => {
      const next = source.map((s, l) => render(s, draft[l]));
      if (local) {
        const res = await fetch("/publish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, source, draft }),
        });
        if (!res.ok) throw Error(await res.text());
      } else await publish(id, source, next, token.trim());
      setCache({ ...cache, [id]: next });
      setSource(next);
      setDraft(values(next));
      mark("");
      auth("");
      localStorage.removeItem(key(id));
      show("edit");
      notify("Kaydedildi. GitHub Pages yayını sıraya alındı.");
    });
  }
  return (
    <Layout title="Wiki Yönetimi" noFooter>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className="studio">
        <aside>
          <small>TRAFFIC ENGINE · v{release.version}</small>
          <h2>
            Rehberler <span>{visible.length}</span>
          </h2>
          <input
            type="search"
            aria-label="Rehber ara"
            placeholder="Rehber ara…"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <nav aria-label="Rehber seç">
            {groups.map((g) => {
              const ids = Object.keys(g.pages).filter((p) =>
                visible.includes(p),
              );
              return ids.length ? (
                <section key={g.label[1]}>
                  <h3>{g.label[1]}</h3>
                  {ids.map((p) => (
                    <button
                      key={p}
                      aria-pressed={p === id}
                      disabled={!!busy}
                      onClick={() => open(p)}
                    >
                      {pages[p][1]}
                    </button>
                  ))}
                </section>
              ) : null;
            })}
            {!visible.length && <p>Rehber bulunamadı.</p>}
          </nav>
        </aside>
        <article>
          <header>
            <div>
              <small>WİKİ YÖNETİMİ</small>
              <h1>{pages[id][labels[lang]]}</h1>
            </div>
            <a
              target="_blank"
              rel="noreferrer"
              href={base + ["tr/", "", "de/"][lang] + "docs/" + id + "/"}
            >
              Sayfayı aç ↗
            </a>
          </header>
          <div className="tools">
            <div>
              {locales.map((l, i) => (
                <button
                  key={l.id}
                  aria-pressed={lang === i}
                  disabled={!!busy}
                  onClick={() => {
                    switchLang(i);
                    if (view === "review") show("edit");
                  }}
                >
                  {l.label}
                  {changed[i] ? " •" : ""}
                </button>
              ))}
            </div>
            <div>
              <button
                aria-pressed={view === "edit"}
                onClick={() => show("edit")}
              >
                Düzenle
              </button>
              <button
                aria-pressed={view === "preview"}
                onClick={() => show("preview")}
              >
                Önizle
              </button>
            </div>
          </div>
          {view === "review" ? (
            <section className="review">
              <h2>Yayın öncesi kontrol</h2>
              {draft[0].map((_, i) =>
                draft.some((a, l) => a[i] !== original[l][i]) ? (
                  <div key={i}>
                    {draft.map((a, l) =>
                      a[i] !== original[l][i] ? (
                        <section key={l}>
                          <button
                            onClick={() => {
                              switchLang(l);
                              show("edit");
                            }}
                          >
                            {locales[l].label} ✎
                          </button>
                          <del>{original[l][i]}</del>
                          <p>{formatted(a[i])}</p>
                        </section>
                      ) : null,
                    )}
                  </div>
                ) : null,
              )}
              {!local && (
                <div className="access">
                  <label>
                    GitHub erişim anahtarı
                    <input
                      type="password"
                      autoComplete="off"
                      value={token}
                      onChange={(e) => auth(e.target.value)}
                    />
                  </label>
                  <p>
                    Yayın için yalnızca TrafficEngine-Wiki deposuna{" "}
                    <b>Contents · Read and write</b> izni ver. Anahtar diske
                    kaydedilmez.{" "}
                    <a
                      href="https://github.com/settings/personal-access-tokens/new"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Anahtar oluştur ↗
                    </a>
                  </p>
                </div>
              )}
            </section>
          ) : (
            <section
              className={view === "preview" ? "adminPreview" : "adminFields"}
            >
              {fields.map(({ prefix, value }, i) => {
                const heading = prefix === "## ",
                  text = draft[lang][i];
                if (view === "preview")
                  return heading ? (
                    <h2 key={i}>{text}</h2>
                  ) : (
                    <p key={i}>
                      {prefix}
                      {formatted(text)}
                    </p>
                  );
                return (
                  <div className={heading ? "heading" : ""} key={i}>
                    <label htmlFor={"field" + i}>
                      {heading
                        ? "Bölüm başlığı"
                        : prefix
                          ? prefix + " adım"
                          : "Metin"}
                    </label>
                    {text !== value && (
                      <button
                        disabled={!!busy}
                        onClick={() =>
                          setDraft(
                            draft.map((a, l) =>
                              l === lang
                                ? a.map((v, j) => (j === i ? value : v))
                                : a,
                            ),
                          )
                        }
                      >
                        Geri al
                      </button>
                    )}
                    <textarea
                      rows={
                        heading
                          ? 1
                          : Math.min(
                              10,
                              Math.max(2, Math.ceil(text.length / 78)),
                            )
                      }
                      id={"field" + i}
                      value={text}
                      lang={locales[lang].id}
                      disabled={!!busy}
                      onChange={(e) => {
                        const next = e.target.value.replace(/\r?\n/g, " ");
                        notify("");
                        warn("");
                        setDraft(
                          draft.map((a, l) =>
                            l === lang
                              ? a.map((v, j) => (j === i ? next : v))
                              : a,
                          ),
                        );
                      }}
                    />
                  </div>
                );
              })}
            </section>
          )}
          <footer>
            {error && (
              <div role="alert">
                {error}{" "}
                {error.includes("Eski taslağı") && (
                  <a
                    download={id + ".json"}
                    href={
                      "data:application/json;charset=utf-8," +
                      encodeURIComponent(localStorage.getItem(key(id)) || "")
                    }
                  >
                    İndir
                  </a>
                )}
              </div>
            )}
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={sync}
                  disabled={!!busy || view === "review"}
                  onChange={(e) => setSync(e.target.checked)}
                />{" "}
                Türkçe değişiklikleri İngilizce ve Almancaya çevir
              </label>
              <div role="status">
                {busy ||
                  saved ||
                  (dirty
                    ? "Taslak bu tarayıcıda saklanır."
                    : "Düzenlemeye başlamak için bir metne tıkla.")}{" "}
                {saved.startsWith("Kaydedildi") && (
                  <a href={"https://github.com/" + repository + "/actions"}>
                    Yayını izle
                  </a>
                )}
              </div>
            </div>
            {view === "review" ? (
              <button
                className="send"
                disabled={!!busy || (!local && !token.trim()) || need}
                onClick={send}
              >
                Yayını Onayla
              </button>
            ) : (
              <button
                className="send"
                disabled={!dirty || !!busy}
                onClick={review}
              >
                {need ? "Çevir ve incele" : "Değişiklikleri incele"}
              </button>
            )}
          </footer>
        </article>
      </main>
    </Layout>
  );
}
