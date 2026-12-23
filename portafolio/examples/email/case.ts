export const rows = [
  { recipient: "A", attempt: 1, smtp: 451 },
  { recipient: "A", attempt: 2, smtp: 250 },
  { recipient: "B", attempt: 1, smtp: 550 },
  { recipient: "C", attempt: 2, smtp: 421 },
  { recipient: "D", attempt: 3, smtp: 450 },
];

export function processBatch(input: typeof rows) {
  const last = new Map<string, (typeof input)[number]>();
  for (const row of input) {
    if ((last.get(row.recipient)?.attempt ?? 0) < row.attempt)
      last.set(row.recipient, row);
  }
  return [...last.values()].map(({ recipient, smtp, attempt }) => {
    const family = Math.floor(smtp / 100);
    const state =
      family === 2
        ? "accepted"
        : family === 5
          ? "permanent"
          : family === 4 && attempt < 3
            ? "retry"
            : "review";
    return {
      recipient,
      state,
      waitMinutes: state === "retry" ? 5 * 2 ** (attempt - 1) : 0,
    };
  });
}
