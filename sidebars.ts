import groups from "./navigation.json";
export default {
  wiki: groups.map((g) => ({
    type: "category",
    label: g.label[0],
    items: Object.keys(g.pages),
  })),
};
