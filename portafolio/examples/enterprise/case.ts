export const rows = [
  { ticket: "P1", start: 10, end: 30 },
  { ticket: "P1", start: 20, end: 45 },
  { ticket: "P2", start: 20, end: 25 },
];

export function processBatch(input: typeof rows) {
  return [...new Set(input.map((r) => r.ticket))].map((ticket) => {
    const pauses = input
      .filter((r) => r.ticket === ticket)
      .sort((a, b) => a.start - b.start);
    let cursor = 0,
      elapsed = 120;
    for (const { start, end } of pauses) {
      elapsed -= Math.max(0, end - Math.max(cursor, start));
      cursor = Math.max(cursor, end);
    }
    return { ticket, elapsed, overdue: Math.max(0, elapsed - 90) };
  });
}
