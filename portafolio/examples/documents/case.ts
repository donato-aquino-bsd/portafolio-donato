export const rows = [
  { section: "A", pages: 3 },
  { section: "B", pages: 4 },
  { section: "C", pages: 5 },
];

export function processBatch(input: typeof rows) {
  let offset = 0;
  return input.flatMap(({ section, pages }) => {
    const first = Math.max(4 - offset, 1);
    const last = Math.min(9 - offset, pages);
    offset += pages;
    return first <= last ? [{ section, first, last }] : [];
  });
}
