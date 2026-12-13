import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import groups from "../../navigation.json";
export const titles: Record<string, string[]> = Object.assign(
  {},
  ...groups.map((g) => g.pages),
);
export function useLang() {
  const locale = useDocusaurusContext().i18n.currentLocale;
  return locale === "de" ? 2 : locale === "tr" ? 1 : 0;
}
export function norm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i")
    .replaceAll("_", " ")
    .replaceAll("duragi", "duragi durak");
}
export const url = (id: string) => "/docs/" + id + "/";
