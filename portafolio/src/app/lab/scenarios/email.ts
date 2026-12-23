// Clasificación de respuestas SMTP · Datos ficticios
export const samples = [250, 451, 550].map((smtp) => ({ smtp }));
export function run(input: (typeof samples)[number]) {
  return {
    accepted: input.smtp >= 200 && input.smtp < 300,
    retry: input.smtp >= 400 && input.smtp < 500,
  };
}
