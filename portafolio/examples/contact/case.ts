export const rows = [
  { key: "a", payload: "CV", consent: true },
  { key: "a", payload: "CV", consent: true },
  { key: "a", payload: "SQL", consent: true },
  { key: "b", payload: "ETL", consent: false },
];

export function processBatch(input: typeof rows) {
  const outbox = new Map<string, string>();
  return input.map(({ key, payload, consent }) => {
    const state = !consent
      ? "blocked"
      : !outbox.has(key)
        ? "queued"
        : outbox.get(key) === payload
          ? "duplicate"
          : "conflict";
    if (state === "queued") outbox.set(key, payload);
    return { key, state, queued: outbox.size };
  });
}
