// Selección de vista por rol · Datos ficticios
export const samples = ["admin", "reader", "guest"].map((role) => ({ role }));
export function run(input: (typeof samples)[number]) {
  const views = new Map([
    ["admin", "Edit"],
    ["reader", "Details"],
  ]);
  return { view: views.get(input.role) ?? "Login" };
}
