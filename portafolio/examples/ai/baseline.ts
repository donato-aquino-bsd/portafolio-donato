// Selección de contexto por coincidencias · Datos ficticios
export const samples = ["sql etl", "angular", "css"].map((query) => ({
  query,
  topics: ["SQL ETL", "Angular", "SQL"],
}));
export function run(input: (typeof samples)[number]) {
  const terms = queryWords(input.query);
  const score = (topic: string) =>
    queryWords(topic).filter((word) => terms.includes(word)).length;
  return {
    context:
      input.topics.filter(score).sort((a, b) => score(b) - score(a))[0] ?? null,
  };
  function queryWords(value: string) {
    return value.toLowerCase().split(/\s+/);
  }
}
