export const rows = [
  { user: "A", unit: 1, score: 50 },
  { user: "A", unit: 1, score: 85 },
  { user: "A", unit: 2, score: 90 },
  { user: "B", unit: 1, score: 100 },
  { user: "B", unit: 1, score: 100 },
];

export function processBatch(input: typeof rows) {
  const best = new Map<string, Map<number, number>>();
  for (const { user, unit, score } of input) {
    const marks = best.get(user) ?? new Map<number, number>();
    marks.set(unit, Math.max(score, marks.get(unit) ?? 0));
    best.set(user, marks);
  }
  return [...best].map(([user, marks]) => {
    const missing = [1, 2].filter((unit) => (marks.get(unit) ?? 0) < 80);
    return {
      user,
      missing: missing.join(",") || "-",
      certified: !missing.length,
    };
  });
}
