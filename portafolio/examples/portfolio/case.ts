export const rows = [
  { text: "cv", voice: "a", age: 2 },
  { text: "sql", voice: "a", age: 90 },
  { text: "sql", voice: "a", age: 90 },
  { text: "sql", voice: "b", age: 90 },
];

export function processBatch(input: typeof rows) {
  const pending = new Set<string>();
  return input.map(({ text, voice, age }) => {
    const key = JSON.stringify([text, voice]);
    const action = age < 60 ? "cache" : pending.has(key) ? "join" : "fetch";
    if (action === "fetch") pending.add(key);
    return { text, voice, action };
  });
}
