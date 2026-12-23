export const rows = [
  { code: " a ", rev: 2, amount: 45 },
  { code: "A", rev: 1, amount: 60 },
  { code: "B", rev: 2, amount: -1 },
  { code: "C", rev: 1, amount: 80 },
];

export function processBatch(input: typeof rows) {
  const latest = new Map<string, number>();
  for (const { code, rev } of input) {
    const id = code.trim().toUpperCase();
    latest.set(id, Math.max(rev, latest.get(id) ?? 0));
  }
  return input.map(({ code, rev, amount }) => {
    const id = code.trim().toUpperCase();
    const state =
      !id || amount < 0 ? "reject" : rev !== latest.get(id) ? "stale" : "load";
    return { id, rev, state };
  });
}
