export const rows = [
  { scope: "A", role: "reader", owner: "A", total: 300 },
  { scope: "A", role: "finance", owner: "B", total: 700 },
  { scope: "B", role: "finance", owner: "B", total: 800 },
];

export function processBatch(input: typeof rows) {
  function policy(row: (typeof input)[number]) {
    return row.scope !== row.owner
      ? "deny"
      : row.role === "finance"
        ? "full"
        : "limited";
  }
  return input.map((row) => {
    const view = policy(row);
    return {
      view,
      status: view === "deny" ? 403 : 200,
      amount: view === "full" ? String(row.total) : "-",
    };
  });
}
