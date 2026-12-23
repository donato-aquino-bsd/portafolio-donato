// Intervalo de fechas semiabierto · Datos ficticios
export const samples = [1, 2, 3].map((day) => ({
  day,
  from: 1,
  until: 3,
  month: "2026-01",
}));
export function run(input: (typeof samples)[number]) {
  return { selected: input.day >= input.from && input.day < input.until };
}
