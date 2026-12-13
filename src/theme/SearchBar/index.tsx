import React, { useState, useEffect, useRef } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { norm, useLang } from "../../components/shared";
type Row = [string, string, string];
const cache = new Map<string, Promise<Row[]>>();
export default function Search({ large = false }: { large?: boolean }) {
  const l = useLang(),
    path = useBaseUrl("/search-" + l + ".json"),
    box = useRef<HTMLInputElement>(null);
  const [q, set] = useState(""),
    [rows, load] = useState<Row[]>([]),
    [show, toggle] = useState(false),
    [failed, fail] = useState(false);
  const label = [
    "Search guides, blocks and items",
    "Rehber, blok veya eşya ara",
    "Anleitungen, Blöcke und Gegenstände suchen",
  ][l];
  useEffect(() => {
    if (large) return;
    function focus(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        box.current?.focus();
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  const words = norm(q.trim()).split(/\s+/);
  const results = rows
    .filter((r) => words.every((w) => r[2].includes(w)))
    .sort(
      (a, b) =>
        Number(norm(b[0]).includes(norm(q))) -
        Number(norm(a[0]).includes(norm(q))),
    )
    .slice(0, 9);
  return (
    <div
      role="search"
      className={"finder " + (large ? "big" : "")}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          box.current?.focus();
          toggle(false);
        }
        const nodes = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>("input,a"),
          ),
          i = nodes.indexOf(e.target as HTMLElement);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          nodes[
            (i + (e.key === "ArrowDown" ? 1 : -1) + nodes.length) % nodes.length
          ]?.focus();
        }
        if (e.key === "Enter" && i === 0) nodes[1]?.click();
      }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        aria-hidden
      >
        <circle cx="10" cy="10" r="7" />
        <path d="M15 15l6 6" />
      </svg>
      <input
        ref={box}
        aria-label={label}
        type="search"
        placeholder={large ? label : ["Search", "Ara", "Suchen"][l]}
        value={q}
        onChange={(e) => {
          set(e.target.value);
          toggle(true);
        }}
        onFocus={() => {
          toggle(true);
          if (!cache.has(path))
            cache.set(
              path,
              fetch(path).then((r) => r.json()),
            );
          cache
            .get(path)!
            .then(load)
            .catch(() => {
              fail(true);
              cache.delete(path);
            });
        }}
      />
      {!large && <kbd>Ctrl K</kbd>}
      {show && q.trim() && (
        <div className="results">
          {results.map(([name, to]) => (
            <Link
              key={to}
              to={to}
              onClick={() => {
                toggle(false);
                set("");
              }}
            >
              {name}
            </Link>
          ))}
          {!results.length &&
            (failed
              ? "⚠"
              : !rows.length
                ? "…"
                : ["No matches", "Sonuç yok", "Keine Treffer"][l])}
        </div>
      )}
    </div>
  );
}
