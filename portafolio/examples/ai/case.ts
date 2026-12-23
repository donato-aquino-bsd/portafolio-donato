export const rows = [
  { doc: "A", terms: "SQL ETL", cost: 60, visible: true },
  { doc: "B", terms: "SQL", cost: 50, visible: true },
  { doc: "C", terms: "ETL", cost: 30, visible: true },
  { doc: "D", terms: "SQL ETL", cost: 20, visible: false },
];

export function processBatch(input: typeof rows) {
  const query = new Set(["SQL", "ETL"]);
  let left = 100;
  return input
    .filter((row) => row.visible)
    .map((row) => ({
      ...row,
      score: [...new Set(row.terms.split(" "))].filter((t) => query.has(t))
        .length,
    }))
    .sort((a, b) => b.score - a.score || a.cost - b.cost)
    .map(({ doc, cost, score }) => {
      const keep = score > 0 && cost <= left;
      if (keep) left -= cost;
      return { doc, score, keep, left };
    });
}
