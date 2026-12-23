// Validación de un mensaje · Datos ficticios
export const samples = ["  ", "Hola", "Consulta sobre SQL"].map((message) => ({
  message,
  min: 10,
}));
export function run(input: (typeof samples)[number]) {
  const length = input.message.trim().length;
  return { missing: Math.max(0, input.min - length) };
}
