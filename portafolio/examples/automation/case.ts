export const rows = [
  { job: "A", attempt: 1, status: 503 },
  { job: "A", attempt: 2, status: 200 },
  { job: "B", attempt: 2, status: 429 },
  { job: "C", attempt: 4, status: 503 },
  { job: "D", attempt: 1, status: 400 },
];

export function processBatch(input: typeof rows) {
  const latest = new Map<string, (typeof input)[number]>();
  for (const row of input) {
    if (row.attempt > (latest.get(row.job)?.attempt ?? 0))
      latest.set(row.job, row);
  }
  return [...latest.values()].map(({ job, attempt, status }) => {
    const retry = (status === 429 || status >= 500) && attempt < 4;
    const queue =
      status >= 200 && status < 300 ? "done" : retry ? "retry" : "review";
    return { job, queue, seconds: retry ? 30 * 2 ** (attempt - 1) : 0 };
  });
}
