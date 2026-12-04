let audioContext: AudioContext | null = null;

/** Short synthesized feedback sounds, no audio files */
export function playFeedback(kind: 'correct' | 'wrong' | 'complete') {
  try {
    audioContext ??= new AudioContext();
    const ctx = audioContext;
    const notes =
      kind === 'correct' ? [660, 880] : kind === 'complete' ? [523, 659, 784, 1047] : [220, 185];
    notes.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + index * 0.11;
      oscillator.type = kind === 'wrong' ? 'triangle' : 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.22);
    });
  } catch {
    // Sounds are optional
  }
}

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Reads a Spanish word or sentence with the browser's speech synthesis */
export function speak(text: string, slow = false) {
  if (!speechSupported) {
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES';
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('es'));
  if (voice) {
    utterance.voice = voice;
  }
  utterance.rate = slow ? 0.6 : 0.9;
  synth.speak(utterance);
}
