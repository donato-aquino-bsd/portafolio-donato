export const rows = [
  { op: "a", base: 2, change: 5 },
  { op: "a", base: 2, change: 5 },
  { op: "b", base: 2, change: 3 },
  { op: "c", base: 3, change: -2 },
];

export function processBatch(input: typeof rows) {
  let version = 2,
    total = 10;
  const seen = new Set<string>();
  return input.map(({ op, base, change }) => {
    const state = seen.has(op)
      ? "duplicate"
      : base !== version
        ? "conflict"
        : "saved";
    if (state === "saved") {
      seen.add(op);
      version++;
      total += change;
    }
    return { op, state, version, total };
  });
}
