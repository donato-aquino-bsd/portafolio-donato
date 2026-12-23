// Paginación de un catálogo · Datos ficticios
export const samples = [1, 2, 3].map((page) => ({
  page,
  size: 2,
  items: ["A", "B", "C"],
}));
export function run(input: (typeof samples)[number]) {
  const start = (input.page - 1) * input.size;
  return { items: input.items.slice(start, start + input.size) };
}
