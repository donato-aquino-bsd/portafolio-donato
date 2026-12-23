export const rows = [
  { client: "A", etag: 3, qty: 7 },
  { client: "B", etag: 3, qty: 9 },
  { client: "B", etag: 4, qty: -1 },
  { client: "B", etag: 4, qty: 9 },
];

export function processBatch(input: typeof rows) {
  let version = 3,
    stock = 4;
  return input.map(({ client, etag, qty }) => {
    const status = etag !== version ? 412 : qty < 0 ? 422 : 200;
    if (status === 200) {
      version++;
      stock = qty;
    }
    return { client, status, version, stock };
  });
}
