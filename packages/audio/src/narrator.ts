/**
 * narrator.ts: reads text aloud with the browser speech voices
 * The narrator speaks the page text for people who want it, and it follows the same mixer and volume as the other sounds.
 * Narrator queues each request as a job, so two sentences never talk over each other.
 * SpeakOptions lets a caller pick the language, speed, pitch and a voice name (or part of one, such as "Google").
 * The narrator runs through the speech API of the browser, so it needs no audio file and no server.
 * Its volume is read from the narrator bus, so muting the narrator in the mixer silences it at once.
 */

import type { AudioEngine } from './engine';
import { channelGain } from './settings';

export interface SpeakOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
  /** A voice name, or part of one ("Google", "Thomas"). */
  voice?: string;
}

interface Job {
  text: string;
  o: SpeakOptions;
  done: () => void;
}

/**
 * The narrator: spoken text through the browser's speech synthesis, or recorded clips through the mixer.
 * Lines queue up; while one plays, SFX and music duck. The narrator fader scales speech volume.
 * Note: browsers cannot route speech synthesis through WebAudio, so the EQ and reverb colour clips only.
 */
export class Narrator {
  private queue: Job[] = [];
  private current: Job | null = null;
  private clip: AudioBufferSourceNode | null = null;

  constructor(private e: AudioEngine) {}

  get supported() {
    return (
      typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }

  get speaking() {
    return this.current !== null;
  }

  voices(): SpeechSynthesisVoice[] {
    return this.supported ? speechSynthesis.getVoices() : [];
  }

  /** Speak a line after the ones already queued. Resolves when it has been spoken (or skipped). */
  speak(text: string, o: SpeakOptions = {}): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push({ text, o, done: resolve });
      if (!this.current) this.next();
    });
  }

  /** Play a recorded narration clip through the mixer (so EQ and reverb apply). */
  async playClip(url: string): Promise<void> {
    const c = this.e.ensure();
    const buf = await this.e.buffer(url);
    const out = this.e.busInput('narrator');
    if (!c || !buf || !out) return;
    this.e.setSpeaking(true);
    await new Promise<void>((resolve) => {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(out);
      src.onended = () => resolve();
      this.clip = src;
      src.start();
    });
    this.clip = null;
    if (!this.current) this.e.setSpeaking(false);
  }

  stop() {
    for (const j of this.queue.splice(0)) j.done();
    if (this.supported) speechSynthesis.cancel();
    try {
      this.clip?.stop();
    } catch {
      // already ended
    }
    this.current?.done();
    this.current = null;
    this.e.setSpeaking(false);
  }

  private next() {
    const job = this.queue.shift();
    if (!job) {
      this.current = null;
      this.e.setSpeaking(false);
      return;
    }
    this.current = job;
    if (!this.supported) {
      job.done();
      this.next();
      return;
    }
    const s = this.e.getSettings();
    const u = new SpeechSynthesisUtterance(job.text);
    u.lang = job.o.lang ?? document.documentElement.lang ?? 'en';
    u.rate = job.o.rate ?? 1;
    u.pitch = job.o.pitch ?? 1;
    // Speech volume is linear 0..1: use the same curve as the faders so it sits right next to the other buses.
    u.volume = Math.min(1, Math.sqrt(channelGain(s.narrator) * channelGain(s.main)));
    if (job.o.voice) {
      const v = this.voices().find((x) =>
        x.name.toLowerCase().includes(job.o.voice?.toLowerCase() ?? ''),
      );
      if (v) u.voice = v;
    }
    const finish = () => {
      if (this.current !== job) return;
      job.done();
      this.next();
    };
    u.onboundary = () => this.e.pulseSpeech();
    u.onstart = () => this.e.pulseSpeech();
    u.onend = finish;
    u.onerror = finish;
    this.e.setSpeaking(true);
    speechSynthesis.speak(u);
    this.e.emit('narrator:line', { text: job.text });
  }
}
