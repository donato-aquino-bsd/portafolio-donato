// Cola de sincronización móvil · Datos ficticios
export const samples = [0, 1, 3].map((capacity) => ({
  queue: [7, 8, 9],
  capacity,
}));
export function run(input: (typeof samples)[number]) {
  return {
    sync: input.queue.slice(0, input.capacity),
    pending: input.queue.slice(input.capacity),
  };
}
