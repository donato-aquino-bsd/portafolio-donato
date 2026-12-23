// Filtrado de una lista · Datos ficticios
export const samples = ["sql", "JS", "CSS"].map((filter) => ({
  filter,
  items: ["SQL", "MySQL", "RxJS"],
}));
export function run(input: (typeof samples)[number]) {
  return {
    visible: input.items.filter((item) =>
      item.toLowerCase().includes(input.filter.toLowerCase()),
    ),
  };
}
