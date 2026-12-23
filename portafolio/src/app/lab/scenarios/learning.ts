// Progreso del curso · Datos ficticios
export const samples = [[], [1, 2, 2], [1, 2, 3, 4]].map((done) => ({
  done,
  lessons: 4,
}));
export function run(input: (typeof samples)[number]) {
  const percent = (100 * new Set(input.done).size) / input.lessons;
  return { percent, complete: percent === 100 };
}
