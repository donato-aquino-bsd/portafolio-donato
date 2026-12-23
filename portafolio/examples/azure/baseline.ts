// Escalado por carga · Datos ficticios
export const samples = [0, 120, 800].map((requestsPerSecond) => ({
  requestsPerSecond,
  perInstance: 100,
  max: 4,
}));
export function run(input: (typeof samples)[number]) {
  return {
    instances: Math.max(
      1,
      Math.min(
        input.max,
        Math.ceil(input.requestsPerSecond / input.perInstance),
      ),
    ),
  };
}
