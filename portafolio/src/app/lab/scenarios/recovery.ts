// Detección de archivos faltantes · Datos ficticios
export const samples = [["a", "b"], ["a"], []].map((files) => ({
  manifest: ["a", "b"],
  files,
}));
export function run(input: (typeof samples)[number]) {
  return {
    restore: input.manifest.filter((file) => !input.files.includes(file)),
  };
}
