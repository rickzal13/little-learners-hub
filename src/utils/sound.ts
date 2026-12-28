'use client';

type SoundKind =
  | 'pop'
  | 'chime'
  | 'boing'
  | 'softWrong'
  | 'flip'
  | 'win'
  | 'munch'
  | 'peekaboo';

const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

let audioCtx: AudioContext | null = null;
let mutedFlag = false;
let pentatonicIndex = 0;
let activeAudio: HTMLAudioElement | null = null;

function stopActiveSpeech(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

export function setSoundMuted(muted: boolean): void {
  mutedFlag = muted;
  if (muted) {
    stopActiveSpeech();
  }
}

export function isSoundMuted(): boolean {
  return mutedFlag;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) {
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  options: {
    type?: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    gain: number;
  }
): void {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = options.type ?? 'sine';
  osc.frequency.setValueAtTime(options.startFreq, options.startTime);
  if (options.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.endFreq),
      options.startTime + options.duration
    );
  }
  gainNode.gain.setValueAtTime(0.0001, options.startTime);
  gainNode.gain.linearRampToValueAtTime(options.gain, options.startTime + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(
    0.0001,
    options.startTime + options.duration
  );

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);
  osc.start(options.startTime);
  osc.stop(options.startTime + options.duration + 0.02);
}

export function playSfx(kind: SoundKind): void {
  if (mutedFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  switch (kind) {
    case 'pop':
      playTone(ctx, {
        type: 'sine',
        startFreq: 360,
        endFreq: 760,
        startTime: now,
        duration: 0.11,
        gain: 0.16,
      });
      break;
    case 'flip':
      playTone(ctx, {
        type: 'triangle',
        startFreq: 480,
        endFreq: 680,
        startTime: now,
        duration: 0.09,
        gain: 0.11,
      });
      break;
    case 'boing':
      playTone(ctx, {
        type: 'sine',
        startFreq: 210,
        endFreq: 520,
        startTime: now,
        duration: 0.22,
        gain: 0.14,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 520,
        endFreq: 340,
        startTime: now + 0.1,
        duration: 0.16,
        gain: 0.09,
      });
      break;
    case 'softWrong':
      // Gentle wooden nudge — never a harsh buzzer
      playTone(ctx, {
        type: 'triangle',
        startFreq: 260,
        endFreq: 200,
        startTime: now,
        duration: 0.16,
        gain: 0.09,
      });
      break;
    case 'chime':
      playTone(ctx, {
        type: 'sine',
        startFreq: 523.25,
        startTime: now,
        duration: 0.22,
        gain: 0.14,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 659.25,
        startTime: now + 0.09,
        duration: 0.25,
        gain: 0.14,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 783.99,
        startTime: now + 0.18,
        duration: 0.34,
        gain: 0.16,
      });
      break;
    case 'win':
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        playTone(ctx, {
          type: 'triangle',
          startFreq: freq,
          startTime: now + idx * 0.09,
          duration: 0.32,
          gain: 0.15,
        });
      });
      break;
    case 'munch':
      // Gentle playful chewing pops for Beri Makan Hewan
      [0, 0.12, 0.24].forEach((offset, idx) => {
        playTone(ctx, {
          type: 'sine',
          startFreq: idx === 1 ? 340 : 280,
          endFreq: idx === 1 ? 470 : 390,
          startTime: now + offset,
          duration: 0.09,
          gain: 0.13,
        });
      });
      break;
    case 'peekaboo':
      // Cheerful two-note "Ci-luk-ba!" chime
      playTone(ctx, {
        type: 'sine',
        startFreq: 420,
        endFreq: 560,
        startTime: now,
        duration: 0.11,
        gain: 0.13,
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: 660,
        endFreq: 880,
        startTime: now + 0.12,
        duration: 0.2,
        gain: 0.15,
      });
      break;
  }
}

export function playPentatonicBubble(): void {
  if (mutedFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = PENTATONIC_HZ[pentatonicIndex % PENTATONIC_HZ.length];
  pentatonicIndex += 1;

  const now = ctx.currentTime;
  playTone(ctx, {
    type: 'sine',
    startFreq: freq,
    endFreq: freq * 1.18,
    startTime: now,
    duration: 0.2,
    gain: 0.15,
  });
}

/**
 * Speaks Indonesian text via Web Speech API (id-ID), or plays a custom .mp3 file
 * from `/public/audio/` if `audioUrl` is supplied and playable.
 */
export function speakIndonesian(text: string, audioUrl?: string): void {
  if (mutedFlag || typeof window === 'undefined') return;

  stopActiveSpeech();

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    activeAudio = audio;
    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
    };
    audio.play().catch(() => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      speakWithSynthesis(text);
    });
    return;
  }

  speakWithSynthesis(text);
}

function speakWithSynthesis(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    playSfx('pop');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.88;
    utterance.pitch = 1.12;

    const voices = window.speechSynthesis.getVoices();
    const indoVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith('id')
    );
    if (indoVoice) {
      utterance.voice = indoVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    playSfx('pop');
  }
}
