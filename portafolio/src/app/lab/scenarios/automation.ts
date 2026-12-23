// Reintentos con espera creciente · Datos ficticios
export const samples = [0, 2, 5].map((failures) => ({
  failures,
  maxRetries: 3,
}));
export function run(input: (typeof samples)[number]) {
  return {
    waitSeconds: Array.from(
      { length: Math.min(input.failures, input.maxRetries) },
      (_, i) => 2 ** i,
    ),
    success: input.failures <= input.maxRetries,
  };
}
