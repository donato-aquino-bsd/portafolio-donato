export const rows = [
  { id: 1, parent: 0, valid: true },
  { id: 2, parent: 1, valid: true },
  { id: 3, parent: 2, valid: false },
  { id: 4, parent: 3, valid: true },
  { id: 5, parent: 2, valid: true },
];

export function processBatch(input: typeof rows) {
  const chains = new Map<number, string>([[0, ""]]);
  return [...input]
    .sort((a, b) => a.id - b.id)
    .map(({ id, parent, valid }) => {
      if (valid && chains.has(parent))
        chains.set(id, [chains.get(parent), id].filter(Boolean).join(" → "));
      return { id, path: chains.get(id) ?? "blocked" };
    });
}
