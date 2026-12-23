// Clasificación con empates · Datos ficticios
export const samples = [
  [9, 9, 5],
  [3, 7, 3],
  [2, 2, 2],
].map((scores) => ({ scores }));
export function run(input: (typeof samples)[number]) {
  const sorted = [...new Set(input.scores)].sort((a, b) => b - a);
  return { denseRank: input.scores.map((score) => 1 + sorted.indexOf(score)) };
}
