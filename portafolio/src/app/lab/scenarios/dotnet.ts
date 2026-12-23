// Respuesta de una API por ID · Datos ficticios
export const samples = [7, 8, -1].map((id) => ({ id, records: [7, 9] }));
export function run(input: (typeof samples)[number]) {
  return {
    status: input.id <= 0 ? 400 : input.records.includes(input.id) ? 200 : 404,
  };
}
