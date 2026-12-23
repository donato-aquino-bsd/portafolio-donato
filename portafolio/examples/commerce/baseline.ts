// Descuento por volumen · Datos ficticios
export const samples = [1, 3, 5].map((units) => ({ units, priceMXN: 120 }));
export function run(input: (typeof samples)[number]) {
  const subtotal = input.units * input.priceMXN;
  const discount = input.units >= 3 ? subtotal / 10 : 0;
  return { discount, totalMXN: subtotal - discount };
}
