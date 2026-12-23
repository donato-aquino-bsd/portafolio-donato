// Ventas por región · Datos ficticios
export const samples = ["MX", "US", "CA"].map((region) => ({
  region,
  ordersUSD: [
    ["MX", 40],
    ["US", 30],
    ["MX", 20],
  ],
}));
export function run(input: (typeof samples)[number]) {
  const rows = input.ordersUSD.filter(([region]) => region === input.region);
  return {
    orders: rows.length,
    totalUSD: rows.reduce((sum, row) => sum + Number(row[1]), 0),
  };
}
