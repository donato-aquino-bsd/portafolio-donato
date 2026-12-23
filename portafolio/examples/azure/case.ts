export const rows = [
  { minute: 1, rps: 310 },
  { minute: 2, rps: 80 },
  { minute: 3, rps: 290 },
  { minute: 4, rps: 60 },
  { minute: 5, rps: 70 },
];

export function processBatch(input: typeof rows) {
  let instances = 2,
    quiet = 0;
  return input.map(({ minute, rps }) => {
    const target = Math.min(6, Math.max(1, Math.ceil(rps / 100)));
    quiet = target < instances ? quiet + 1 : 0;
    if (target > instances) instances = target;
    if (quiet >= 2) {
      instances = Math.max(target, instances - 1);
      quiet = 0;
    }
    return { minute, target, instances };
  });
}
