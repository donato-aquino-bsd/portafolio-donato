// Atajos del asistente por palabra clave · Datos ficticios
export const samples = ["CV", "SQL", "?"].map((query) => ({ query }));
export function run(input: (typeof samples)[number]) {
  const routes = new Map([
    ["cv", "#cv"],
    ["sql", "?ejemplo=sql"],
  ]);
  return { link: routes.get(input.query.toLowerCase()) ?? null };
}
