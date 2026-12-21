import type { Signal, WritableSignal } from "@angular/core";
export class Waveform {
  constructor(
    private readonly demo: Signal<string | null>,
    private readonly audioPlaying: Signal<boolean>,
    private readonly audioNotice: WritableSignal<string>,
    private readonly t: (key: string) => string,
  ) {}
  close() {
    void this.audioContext?.close().catch(() => {});
  }
  suspend() {
    void this.audioContext?.suspend().catch(() => {});
  }
  private audioContext?: AudioContext;
  private analyser?: AnalyserNode;
  private audioSource?: MediaElementAudioSourceNode;
  private graphAudio?: HTMLAudioElement;
  private waveFrame = 0;
  private lastWaveFrame = 0;
  private readonly soundSamples = new Uint8Array(512);
  primeAudioContext() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const Constructor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Constructor) return;
    try {
      if (!this.audioContext || this.audioContext.state === "closed")
        this.audioContext = new Constructor();
      void this.audioContext
        .resume()
        .then(() => {
          const audio =
            document.querySelector<HTMLAudioElement>("#assistant-audio");
          if (audio && this.demo()) {
            this.connectAudioGraph(audio);
            if (!audio.paused) this.startSoundWave();
          }
        })
        .catch(() => {});
    } catch {
      /* Native audio playback remains available if Web Audio is unsupported. */
    }
  }
  prepareAudioGraph(audio: HTMLAudioElement) {
    this.primeAudioContext();
    if (this.audioContext?.state === "running") this.connectAudioGraph(audio);
  }
  private connectAudioGraph(audio: HTMLAudioElement) {
    if (
      !this.audioContext ||
      this.audioContext.state !== "running" ||
      this.graphAudio === audio
    )
      return;
    try {
      this.releaseAudioGraph();
      const analyser = this.audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.75;
      const source = this.audioContext.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(this.audioContext.destination);
      this.audioSource = source;
      this.analyser = analyser;
      this.graphAudio = audio;
    } catch {
      this.audioNotice.set(
        this.t(
          "La visualización del sonido no está disponible. Puedes seguir escuchando el audio.",
        ),
      );
    }
  }
  releaseAudioGraph() {
    this.stopSoundWave();
    this.audioSource?.disconnect();
    this.analyser?.disconnect();
    this.audioSource = undefined;
    this.analyser = undefined;
    this.graphAudio = undefined;
  }
  startSoundWave() {
    if (this.waveFrame || !this.demo()) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.drawSoundWave(false);
      return;
    }
    const draw = (time: number) => {
      if (!this.demo() || !this.audioPlaying()) {
        this.waveFrame = 0;
        this.drawSoundWave(false);
        return;
      }
      if (time - this.lastWaveFrame >= 50) {
        this.lastWaveFrame = time;
        this.drawSoundWave(true);
      }
      this.waveFrame = requestAnimationFrame(draw);
    };
    this.waveFrame = requestAnimationFrame(draw);
  }
  stopSoundWave() {
    if (this.waveFrame) cancelAnimationFrame(this.waveFrame);
    this.waveFrame = 0;
    this.drawSoundWave(false);
  }
  private drawSoundWave(live: boolean) {
    const canvas =
      document.querySelector<HTMLCanvasElement>(".audio-sound-wave");
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect(),
      width = Math.max(1, rect.width),
      height = Math.max(1, rect.height),
      ratio = Math.min(devicePixelRatio || 1, 2);
    if (
      canvas.width !== Math.ceil(width * ratio) ||
      canvas.height !== Math.ceil(height * ratio)
    ) {
      canvas.width = Math.ceil(width * ratio);
      canvas.height = Math.ceil(height * ratio);
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    this.soundSamples.fill(128);
    if (live && this.analyser && this.audioContext?.state === "running")
      this.analyser.getByteTimeDomainData(this.soundSamples);
    const bars = Math.max(10, Math.min(44, Math.floor(width / 4))),
      step = Math.floor(this.soundSamples.length / bars);
    const gradient = context.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "#83a7ff");
    gradient.addColorStop(0.5, "#e2fbff");
    gradient.addColorStop(1, "#73dded");
    context.strokeStyle = gradient;
    context.lineWidth = 2;
    context.lineCap = "round";
    context.globalAlpha = live ? 1 : 0.4;
    for (let index = 0; index < bars; index++) {
      let peak = 0;
      for (let sample = index * step; sample < (index + 1) * step; sample++)
        peak = Math.max(peak, Math.abs(this.soundSamples[sample] - 128));
      const amplitude = Math.max(1, Math.min(1, peak / 90) * (height / 2 - 2)),
        x = ((index + 0.5) * width) / bars;
      context.beginPath();
      context.moveTo(x, height / 2 - amplitude);
      context.lineTo(x, height / 2 + amplitude);
      context.stroke();
    }
  }
}
