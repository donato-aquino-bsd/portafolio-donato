// Limpieza y deduplicación · Datos ficticios
export const samples = [[" a", "A", "b"], ["  "], ["x", "Y"]].map((rows) => ({
  rows,
}));
export function run(input: (typeof samples)[number]) {
  const clean = input.rows
    .map((row) => row.trim().toUpperCase())
    .filter(Boolean);
  return { load: [...new Set(clean)] };
}
