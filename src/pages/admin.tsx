import React, { useState } from "react";
import Layout from "@theme/Layout";
import Head from "@docusaurus/Head";
import useBaseUrl from "@docusaurus/useBaseUrl";
import groups from "../../navigation.json";
import {
  blockKind,
  identify,
  locales,
  readGuide,
  repository,
  saveGuide,
  splitGuide,
  validateBlocks,
} from "../components/wikiAdmin";
import type { Guide } from "../components/wikiAdmin";

const languageIndex = { en: 0, tr: 1, de: 2 } as const;
const repoUrl = "https://github.com/" + repository;
const pages: Record<string, string[]> = Object.assign(
  {},
  ...groups.map((group) => group.pages),
);

function Preview({ blocks }: { blocks: string[] }) {
  return (
    <div className="adminPreview">
      {blocks.map((block, i) => {
        if (blockKind(block) === "heading")
          return <h2 key={i}>{block.trim().slice(3)}</h2>;
        if (blockKind(block) !== "text") return null;
        return (
          <p key={i}>
            {block
              .split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g)
              .map((part, j) => {
                if (part.startsWith("**") && part.endsWith("**"))
                  return <strong key={j}>{part.slice(2, -2)}</strong>;
                if (part.startsWith("`") && part.endsWith("`"))
                  return <code key={j}>{part.slice(1, -1)}</code>;
                const link = /^\[([^\]]+)\]\([^)]+\)$/.exec(part);
                return link ? (
                  <span key={j} className="adminLinkPreview">
                    {link[1]}
                  </span>
                ) : (
                  part
                );
              })}
          </p>
        );
      })}
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState("");
  const [account, setAccount] = useState("");
  const [language, setLanguage] = useState(0);
  const [page, setPage] = useState("intro");
  const [guide, setGuide] = useState<Guide>();
  const [blocks, setBlocks] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [commit, setCommit] = useState("");
  const [confirmPublish, setConfirmPublish] = useState(false);
  const locale = locales[language];
  const index = languageIndex[locale.id];
  const title = pages[page][index];
  const root = useBaseUrl("/", { forcePrependBaseUrl: true });
  const base = root.replace(/\/(tr|de)\/$/, "/");
  const live =
    base + (locale.id === "en" ? "" : locale.id + "/") + "docs/" + page + "/";
  const dirty = !!guide && blocks.join("") !== guide.source;
  const originalBlocks = guide ? splitGuide(guide.source) : [];

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "İşlem tamamlanamadı.");
    } finally {
      setBusy(false);
    }
  }

  function changeSelection(change: () => void) {
    if (dirty && !window.confirm("Kaydedilmemiş değişiklikler silinsin mi?"))
      return;
    change();
    setGuide(undefined);
    setCommit("");
    setError("");
    setConfirmPublish(false);
  }

  return (
    <Layout title="Wiki yönetimi">
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className="wikiAdmin">
        <header className="adminHeader">
          <div>
            <h1>Wiki Yönetimi</h1>
            <p>Bir rehber aç, metnini düzenle ve doğrudan yayımla.</p>
          </div>
          <a
            className="button button--secondary"
            href={repoUrl + "/actions"}
            target="_blank"
            rel="noreferrer"
          >
            Yayınları Gör
          </a>
        </header>

        {!account ? (
          <form
            className="adminCard"
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => setAccount(await identify(token.trim())));
            }}
          >
            <h2>GitHub ile Bağlan</h2>
            <p>
              GitHub’da <strong>TrafficEngine-Wiki</strong> deposuyla sınırlı
              bir erişim anahtarı oluştur. <strong>Contents</strong> için{" "}
              <strong>Read and write</strong> seç.
            </p>
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
            >
              GitHub’da Erişim Anahtarı Oluştur ↗
            </a>
            <label htmlFor="wiki-token">GitHub erişim anahtarı</label>
            <input
              id="wiki-token"
              type="password"
              autoComplete="off"
              spellCheck={false}
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <p className="adminHint">
              Anahtar yalnızca bu sekmenin belleğinde tutulur ve GitHub API’sine
              gönderilir.
            </p>
            <button className="button button--primary" disabled={busy}>
              {busy ? "Bağlanıyor…" : "Bağlan"}
            </button>
          </form>
        ) : (
          <>
            <div className="adminCard adminAccount">
              <span>
                GitHub hesabı <strong>{account}</strong>
              </span>
              <button
                className="button button--secondary"
                disabled={busy}
                onClick={() =>
                  changeSelection(() => {
                    setAccount("");
                    setToken("");
                    setBlocks([]);
                  })
                }
              >
                Bağlantıyı Kes
              </button>
            </div>
            <div className="adminCard adminPicker">
              <label>
                Dil
                <select
                  value={language}
                  disabled={busy}
                  onChange={(e) =>
                    changeSelection(() => setLanguage(Number(e.target.value)))
                  }
                >
                  {locales.map((option, i) => (
                    <option key={option.id} value={i}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Rehber
                <select
                  value={page}
                  disabled={busy}
                  onChange={(e) =>
                    changeSelection(() => setPage(e.target.value))
                  }
                >
                  {groups.map((group) => (
                    <optgroup key={group.label[0]} label={group.label[index]}>
                      {Object.entries(group.pages).map(([id, labels]) => (
                        <option key={id} value={id}>
                          {labels[index]}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <button
                className="button button--primary"
                disabled={busy || !!guide}
                onClick={() =>
                  void run(async () => {
                    const loaded = await readGuide(locale, page, token.trim());
                    setGuide(loaded);
                    setBlocks(splitGuide(loaded.source));
                    setPreview(false);
                  })
                }
              >
                {busy && !guide ? "Yükleniyor…" : "Rehberi Aç"}
              </button>
            </div>
          </>
        )}

        {guide && (
          <section className="adminCard adminEditor" aria-label={title}>
            <div className="adminHeader">
              <div>
                <h2>{title}</h2>
                <a href={live} target="_blank" rel="noreferrer">
                  Yayındaki Sayfayı Aç ↗
                </a>
              </div>
              <div className="adminTabs">
                <button
                  className="button button--secondary"
                  aria-pressed={!preview}
                  onClick={() => setPreview(false)}
                >
                  Düzenle
                </button>
                <button
                  className="button button--secondary"
                  aria-pressed={preview}
                  onClick={() => setPreview(true)}
                >
                  Önizle
                </button>
              </div>
            </div>
            {preview ? (
              <Preview blocks={blocks} />
            ) : (
              <div className="adminFields">
                {blocks.map((block, i) => {
                  const kind = blockKind(originalBlocks[i]);
                  if (kind === "fixed") return null;
                  return (
                    <label key={i} htmlFor={"block-" + i}>
                      {kind === "heading" ? "Bölüm başlığı" : "Metin"}
                      {kind === "heading" ? (
                        <input
                          id={"block-" + i}
                          value={block.trim().slice(3)}
                          disabled={busy}
                          onChange={(e) => {
                            setBlocks((current) =>
                              current.map((value, j) =>
                                i === j
                                  ? value.replace(
                                      /^(\s*## ).*$/m,
                                      (_, prefix) => prefix + e.target.value,
                                    )
                                  : value,
                              ),
                            );
                            setConfirmPublish(false);
                          }}
                        />
                      ) : (
                        <textarea
                          id={"block-" + i}
                          value={block}
                          disabled={busy}
                          rows={Math.max(
                            3,
                            Math.min(10, Math.ceil(block.length / 90)),
                          )}
                          onChange={(e) => {
                            setBlocks((current) =>
                              current.map((value, j) =>
                                i === j ? e.target.value : value,
                              ),
                            );
                            setConfirmPublish(false);
                          }}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            )}
            <div className="adminPublish">
              <div role="status">
                {dirty
                  ? "Kaydedilmemiş değişiklikler var."
                  : "Rehber kaydı güncel."}
                {commit && (
                  <>
                    {" "}
                    <a href={commit} target="_blank" rel="noreferrer">
                      GitHub kaydını gör
                    </a>
                    . Site yayın sırasına alındı.
                  </>
                )}
              </div>
              {confirmPublish && (
                <p>Bu değişiklik {locale.label} rehberini yayına gönderir.</p>
              )}
              <button
                className="button button--primary"
                disabled={!dirty || busy}
                onClick={() => {
                  if (!confirmPublish) {
                    setConfirmPublish(true);
                    setPreview(true);
                    return;
                  }
                  void run(async () => {
                    validateBlocks(originalBlocks, blocks);
                    const source = blocks.join("");
                    const result = await saveGuide(
                      guide,
                      source,
                      title,
                      token.trim(),
                    );
                    setGuide({ ...guide, source, sha: result.content.sha });
                    setBlocks(splitGuide(source));
                    setCommit(result.commit.html_url);
                    setConfirmPublish(false);
                  });
                }}
              >
                {busy
                  ? "Kaydediliyor…"
                  : confirmPublish
                    ? "Yayını Onayla"
                    : "Değişiklikleri Yayımla"}
              </button>
            </div>
          </section>
        )}
        {error && (
          <p className="adminError" role="alert">
            {error}
          </p>
        )}
      </main>
    </Layout>
  );
}
