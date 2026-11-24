// src/lib/notificationSound.ts

export interface SoundPreset {
  id: string;
  name: string;
  description: string;
  toneInfo: string;
}

export const NOTIFICATION_PRESETS: SoundPreset[] = [
  {
    id: "chime",
    name: "Gentle Salon Chime",
    description: "Relaxing, dual-tone bell chime suited for luxury lounges.",
    toneInfo: "A5 (880Hz) → D6 (1175Hz)",
  },
  {
    id: "crystal",
    name: "Crystal Arpeggio",
    description: "Sparkling three-tone ascending chord.",
    toneInfo: "C6 (1047Hz) → E6 (1319Hz) → G6 (1568Hz)",
  },
  {
    id: "marimba",
    name: "Warm Marimba",
    description: "Organic wooden percussive strikes with warm resonance.",
    toneInfo: "E5 (659Hz) → B5 (988Hz)",
  },
  {
    id: "zen",
    name: "Zen Singing Bowl",
    description: "Deep, tranquil harmonic resonance tuned to 432Hz.",
    toneInfo: "432Hz Harmonic & Overtones",
  },
  {
    id: "ding",
    name: "Modern Boutique Ding",
    description: "Crisp, minimalist boutique ping with fast decay.",
    toneInfo: "A6 (1760Hz)",
  },
];

let audioCtx: AudioContext | null = null;
let activeAudioElement: HTMLAudioElement | null = null;
let activeAudioTimeout: ReturnType<typeof setTimeout> | null = null;
let currentPlayingSoundId: string | null = null;
const audioListeners = new Set<(isPlaying: boolean, soundId?: string | null) => void>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function notifyAudioState(isPlaying: boolean, soundId?: string | null): void {
  currentPlayingSoundId = isPlaying ? (soundId || currentPlayingSoundId || "audio") : null;
  audioListeners.forEach((listener) => {
    try {
      listener(isPlaying, currentPlayingSoundId);
    } catch {
      // Ignore listener error
    }
  });
}

export function isNotificationAudioPlaying(): boolean {
  if (activeAudioElement && !activeAudioElement.paused && !activeAudioElement.ended) return true;
  return currentPlayingSoundId !== null;
}

export function subscribeAudioPlayback(listener: (isPlaying: boolean, soundId?: string | null) => void): () => void {
  audioListeners.add(listener);
  listener(isNotificationAudioPlaying(), currentPlayingSoundId);
  return () => {
    audioListeners.delete(listener);
  };
}

export function stopNotificationSound(): void {
  if (activeAudioTimeout) {
    clearTimeout(activeAudioTimeout);
    activeAudioTimeout = null;
  }
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {
      // Ignore error
    }
    activeAudioElement = null;
  }
  notifyAudioState(false, null);
}

export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("app_admin_sound_muted") === "true";
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("app_admin_sound_muted", muted ? "true" : "false");
}

export function getActiveSoundId(): string {
  if (typeof window === "undefined") return "chime";
  return localStorage.getItem("app_admin_active_sound") || "chime";
}

export function setActiveSoundId(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("app_admin_active_sound", id);
}

export interface CustomSoundInfo {
  name: string;
  dataUrl: string;
  uploadedAt?: string;
}

export function getCustomSound(): CustomSoundInfo | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("app_custom_notification_sound");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function saveCustomSound(name: string, dataUrl: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    "app_custom_notification_sound",
    JSON.stringify({ name, dataUrl, uploadedAt: new Date().toISOString() })
  );
}

export function deleteCustomSound(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("app_custom_notification_sound");
  if (getActiveSoundId() === "custom") {
    setActiveSoundId("chime");
  }
}

function playCustomAudio(dataUrl: string, soundId: string = "custom", autoStopSec?: number): void {
  stopNotificationSound();
  try {
    const audio = new Audio(dataUrl);
    audio.volume = 0.85;
    activeAudioElement = audio;
    audio.onplay = () => notifyAudioState(true, soundId);
    audio.onpause = () => notifyAudioState(false, null);
    audio.onended = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      notifyAudioState(false, null);
    };
    audio.onerror = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      notifyAudioState(false, null);
    };
    if (autoStopSec && autoStopSec > 0) {
      activeAudioTimeout = setTimeout(stopNotificationSound, autoStopSec * 1000);
    }
    audio.play().catch(() => notifyAudioState(false, null));
  } catch {
    notifyAudioState(false, null);
  }
}

function playPresetChime(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  const gain2 = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(880, now); // A5
  gain1.gain.setValueAtTime(0, now);
  gain1.gain.linearRampToValueAtTime(0.2, now + 0.02);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.8);

  osc2.type = "sine";
  osc2.frequency.setValueAtTime(1174.66, now + 0.15); // D6
  gain2.gain.setValueAtTime(0, now + 0.15);
  gain2.gain.linearRampToValueAtTime(0.25, now + 0.17);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now + 0.15);
  osc2.stop(now + 1.2);
}

function playPresetCrystal(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const frequencies = [1046.5, 1318.51, 1567.98]; // C6, E6, G6
  frequencies.forEach((freq, idx) => {
    const startTime = now + idx * 0.1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.9);
  });
}

function playPresetMarimba(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const notes = [659.25, 987.77]; // E5, B5
  notes.forEach((freq, idx) => {
    const startTime = now + idx * 0.12;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.28, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.45);
  });
}

function playPresetZen(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(432, now); // 432Hz fundamental
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(864, now); // 1st harmonic octave

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 2.0);
  osc2.stop(now + 2.0);
}

function playPresetDing(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(1760, now); // A6
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.2, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.7);
}

export function previewSound(soundId: string, customDataUrl?: string): void {
  if (isNotificationAudioPlaying() && currentPlayingSoundId === soundId) {
    stopNotificationSound();
    return;
  }
  stopNotificationSound();

  if (soundId === "custom") {
    const url = customDataUrl || getCustomSound()?.dataUrl;
    if (url) {
      playCustomAudio(url, "custom");
      return;
    }
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  notifyAudioState(true, soundId);

  let duration = 1000;
  switch (soundId) {
    case "crystal":
      playPresetCrystal(ctx);
      duration = 1200;
      break;
    case "marimba":
      playPresetMarimba(ctx);
      duration = 600;
      break;
    case "zen":
      playPresetZen(ctx);
      duration = 2000;
      break;
    case "ding":
      playPresetDing(ctx);
      duration = 800;
      break;
    case "chime":
    default:
      playPresetChime(ctx);
      duration = 1400;
      break;
  }

  activeAudioTimeout = setTimeout(() => {
    notifyAudioState(false, null);
  }, duration);
}

export function playNotificationSound(): void {
  if (isSoundMuted()) return;
  const activeId = getActiveSoundId();
  if (activeId === "custom") {
    const custom = getCustomSound();
    if (custom?.dataUrl) {
      playCustomAudio(custom.dataUrl, "custom", 30);
      return;
    }
  }
  previewSound(activeId);
}

