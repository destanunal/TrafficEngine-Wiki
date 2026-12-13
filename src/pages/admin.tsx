import React from "react";
import Layout from "@theme/Layout";
import Head from "@docusaurus/Head";

const repo = "https://github.com/destanunal/TrafficEngine-Wiki";

export default function Admin() {
  return (
    <Layout title="Wiki yönetimi">
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main className="wikiAdmin">
        <h1>Wiki yönetimi</h1>
        <p>Wiki deposuna yazma yetkisi olan GitHub hesabınla giriş yap.</p>
        <div className="actions">
          <a href="https://github.dev/destanunal/TrafficEngine-Wiki">
            GitHub düzenleyicisini aç
          </a>
          <a href={repo + "/actions"}>Yayını takip et</a>
        </div>
        <p>
          Yayımlamak için değişikliklerini <code>main</code> dalına kaydet ya da
          bir pull request birleştir.
        </p>
        <ul>
          <li>
            Rehberler · <a href={repo + "/tree/main/docs"}>English</a> ·{" "}
            <a
              href={
                repo +
                "/tree/main/i18n/tr/docusaurus-plugin-content-docs/current"
              }
            >
              Türkçe
            </a>{" "}
            ·{" "}
            <a
              href={
                repo +
                "/tree/main/i18n/de/docusaurus-plugin-content-docs/current"
              }
            >
              Deutsch
            </a>
          </li>
          <li>
            <a href={repo + "/blob/main/src/pages/index.tsx"}>
              Ana sayfa metni
            </a>
          </li>
          <li>
            <a href={repo + "/blob/main/docusaurus.config.ts"}>Site ayarları</a>
          </li>
          <li>
            <a href={repo + "/blob/main/src/css/site.css"}>Tasarım</a>
          </li>
        </ul>
      </main>
    </Layout>
  );
}
