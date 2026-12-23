export const rows = [
  { query: "S", start: 0, latency: 500 },
  { query: "SQ", start: 100, latency: 280 },
  { query: "SQL", start: 200, latency: 70 },
];

export function processBatch(input: typeof rows) {
  const events = input.map((r) => ({ ...r, end: r.start + r.latency }));
  return events
    .sort((a, b) => a.end - b.end)
    .map(({ query, start, end }) => {
      const outdated = input.some((r) => r.start > start && r.start <= end);
      return { query, end, action: outdated ? "ignore" : "render" };
    });
}
