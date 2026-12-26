import http from "node:http";
import fs from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  locales,
  pathFor,
  render,
  repository,
  conflict,
} from "../src/components/wikiAdmin.ts";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const ids = new Set(
  JSON.parse(fs.readFileSync("navigation.json")).flatMap((g) =>
    Object.keys(g.pages),
  ),
);
const remote = "https://github.com/" + repository + ".git";
const git = (args, input, env = process.env) =>
  execFileSync("git", args, {
    encoding: "utf8",
    input,
    env,
    timeout: 90000,
    windowsHide: true,
  });
function head() {
  git(["fetch", "--no-tags", remote, "refs/heads/main"]);
  return git(["rev-parse", "FETCH_HEAD"]).trim();
}
function read(id, sha) {
  if (!ids.has(id)) throw Error("Rehber bulunamadı.");
  return locales.map((_, i) =>
    git(["show", sha + ":" + pathFor(id, i)]).replaceAll("\r", ""),
  );
}
// Stage only the selected guide against the remote snapshot. Never touch the user's index.
function publish({ id, source, draft }) {
  const sha = head();
  const files = read(id, sha);
  if (JSON.stringify(source) !== JSON.stringify(files)) throw Error(conflict);
  const index = path.resolve(".git", "panel-" + randomUUID());
  const env = { ...process.env, GIT_INDEX_FILE: index };
  try {
    git(["read-tree", sha], undefined, env);
    files.forEach((s, i) => {
      const blob = git(
        ["hash-object", "-w", "--stdin"],
        render(s, draft[i]),
      ).trim();
      git(
        [
          "update-index",
          "--add",
          "--cacheinfo",
          "100644",
          blob,
          pathFor(id, i),
        ],
        undefined,
        env,
      );
    });
    const tree = git(["write-tree"], undefined, env).trim();
    const commit = git([
      "commit-tree",
      tree,
      "-p",
      sha,
      "-m",
      "Update guide: " + id,
    ]).trim();
    git(["push", remote, commit + ":refs/heads/main"]);
    current = commit;
  } finally {
    fs.rmSync(index, { force: true });
  }
}
if (!fs.existsSync("build/tr/admin/index.html"))
  throw Error("Önce wiki için npm run build çalıştır.");
let current = head();
const port = 48261;
const host = "127.0.0.1:" + port;
const origin = "http://" + host;
const base = "/TrafficEngine-Wiki/";
const server = http.createServer(async (req, res) => {
  const end = (status, text, type = "text/plain; charset=utf-8") => {
    res.writeHead(status, {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(text);
  };
  if (req.headers.host !== host) return end(403, "");
  try {
    if (
      req.method === "POST" &&
      req.url === "/publish" &&
      req.headers.origin === origin &&
      req.headers["content-type"] === "application/json"
    ) {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 250000) return end(413, "Metin çok uzun.");
      }
      publish(JSON.parse(body));
      return end(200, "OK");
    }
    if (req.method !== "GET") return end(403, "");
    if (req.url.startsWith("/guide/"))
      return end(
        200,
        JSON.stringify(read(req.url.slice(7), current)),
        "application/json",
      );
    const url = new URL(req.url, origin);
    if (!url.pathname.startsWith(base)) return end(404, "");
    const rel = url.pathname.slice(base.length);
    if (rel.startsWith("tr/docs/")) {
      res.writeHead(302, {
        Location: "https://destanunal.github.io" + url.pathname,
      });
      res.end();
      return;
    }
    const p = path.resolve(
      "build",
      rel + (rel.endsWith("/") ? "index.html" : ""),
    );
    const type = {
      ".html": "text/html; charset=utf-8",
      ".js": "application/javascript",
      ".css": "text/css",
      ".png": "image/png",
      ".svg": "image/svg+xml",
      ".json": "application/json",
      ".woff2": "font/woff2",
      ".webp": "image/webp",
    }[path.extname(p)];
    if (
      !p.startsWith(path.resolve("build") + path.sep) ||
      !type ||
      !fs.existsSync(p)
    )
      return end(404, "");
    return end(200, fs.readFileSync(p), type);
  } catch (e) {
    console.error(e.message);
    return end(
      409,
      e.message === conflict
        ? conflict + " Paneli yeniden başlat."
        : "Kaydedilemedi. Git bağlantısını ve panel penceresini kontrol et.",
    );
  }
});
server.listen(port, "127.0.0.1", () => {
  const url = origin + base + "tr/admin/?local";
  console.log(url, "• Kapatmak için Ctrl+C");
  if (!process.argv.includes("--no-open"))
    spawn("rundll32.exe", ["url.dll,FileProtocolHandler", url], {
      windowsHide: true,
    });
});
