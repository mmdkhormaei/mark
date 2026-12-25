/**
 * Pure Web Audio API celebratory sound effects.
 * Zero external audio files so playback works reliably offline.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * Plays a bright, uplifting 4-note victory fanfare when a team reaches 100% of the match target.
 */
export function playVictorySound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Ascending C-major fanfare: C5, E5, G5, C6 + warm final chord
    const notes: Array<{ freq: number; start: number; dur: number; gain: number; type: OscillatorType }> = [
      { freq: 523.25, start: 0.0, dur: 0.16, gain: 0.16, type: 'triangle' },
      { freq: 659.25, start: 0.13, dur: 0.16, gain: 0.16, type: 'triangle' },
      { freq: 783.99, start: 0.26, dur: 0.18, gain: 0.18, type: 'triangle' },
      { freq: 1046.5, start: 0.4, dur: 0.65, gain: 0.2, type: 'triangle' },
      // Warm supporting chord beneath final C6
      { freq: 523.25, start: 0.4, dur: 0.58, gain: 0.08, type: 'sine' },
      { freq: 659.25, start: 0.4, dur: 0.58, gain: 0.08, type: 'sine' },
      { freq: 783.99, start: 0.4, dur: 0.58, gain: 0.08, type: 'sine' },
      // High sparkle shimmer
      { freq: 1567.98, start: 0.52, dur: 0.42, gain: 0.06, type: 'sine' },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gainNode.gain.setValueAtTime(0.0001, now + note.start);
      gainNode.gain.linearRampToValueAtTime(note.gain, now + note.start + 0.025);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.03);
    }
  } catch {
    // Gracefully ignore audio errors when autoplay is restricted.
  }
}
