export const rows = [
  { sku: "A", priority: 2, demand: 4 },
  { sku: "A", priority: 1, demand: 5 },
  { sku: "B", priority: 3, demand: 3 },
];

export function processBatch(input: typeof rows) {
  const stock = new Map([
    ["A", 7],
    ["B", 1],
  ]);
  return [...input]
    .sort((a, b) => a.priority - b.priority)
    .map(({ sku, demand }) => {
      const available = stock.get(sku) ?? 0;
      const reserved = Math.min(available, demand);
      stock.set(sku, available - reserved);
      return { sku, reserved, backorder: demand - reserved };
    });
}
