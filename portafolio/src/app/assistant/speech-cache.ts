type Speech = { answerId: string; locale: string; voice: string; rate: number };
type Clip = { data: string; until: number };

// Keep recordings out of storage. Only synthesized responses enter this tab's cache.
export class SpeechCache {
  private readonly storageKey = "donato-tts-v1";
  private readonly clips = new Map<string, Clip>();
  private readonly pending = new Map<string, Promise<string>>();
  private timer?: number;

  constructor() {
    try {
      const entries = JSON.parse(
        sessionStorage.getItem(this.storageKey) || "[]",
      );
      for (const [key, clip] of entries)
        if (clip.data.startsWith("data:audio/")) this.clips.set(key, clip);
    } catch {
      /* Storage is optional. */
    }
    this.prune();
  }

  private prune() {
    clearTimeout(this.timer);
    const now = Date.now();
    for (const [key, clip] of this.clips)
      if (clip.until <= now) this.clips.delete(key);
    while (this.clips.size > 6)
      this.clips.delete(this.clips.keys().next().value!);
    if (this.clips.size) {
      const next = Math.min(...Array.from(this.clips.values(), (c) => c.until));
      this.timer = window.setTimeout(() => this.prune(), next - now + 1);
    }
    try {
      const entries = [...this.clips];
      sessionStorage.removeItem(this.storageKey);
      while (entries.length) {
        try {
          sessionStorage.setItem(this.storageKey, JSON.stringify(entries));
          break;
        } catch {
          entries.shift();
        }
      }
    } catch {
      /* Memory-only fallback. */
    }
  }

  get(input: Speech): Promise<string> {
    // Only invalidate the old introduction, keeping other conversation audio.
    const key =
      input.answerId === "portfolio-greeting"
        ? JSON.stringify({ ...input, greetingVersion: 3 })
        : JSON.stringify(input);
    const clip = this.clips.get(key);
    if (clip && clip.until > Date.now())
      return Promise.resolve(this.save(key, clip.data));
    const current = this.pending.get(key);
    if (current) return current;
    const task = this.load(input)
      .then((data) => this.save(key, data))
      .finally(() => this.pending.delete(key));
    this.pending.set(key, task);
    return task;
  }

  private save(key: string, data: string) {
    this.clips.delete(key);
    this.clips.set(key, { data, until: Date.now() + 30 * 60_000 });
    this.prune();
    return data;
  }

  private async load(input: Speech): Promise<string> {
    const response = await fetch("/api/assistant/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error();
    const blob = await response.blob();
    if (!blob.type.startsWith("audio/") || !blob.size) throw new Error();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
