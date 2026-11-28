import { AUDIO } from './config.js';

export function createAudio(enabled) {
  let context = null;
  let master = null;

  function start() {
    if (!enabled || context) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = 0;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = AUDIO.filterFrequency;
      filter.connect(master);
      master.connect(context.destination);

      for (let index = 0; index < AUDIO.pad.length; index += 1) {
        const voice = AUDIO.pad[index];
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = voice.frequency;
        oscillator.detune.value = voice.detune;
        const gain = context.createGain();
        gain.gain.value = voice.gain;
        oscillator.connect(gain);
        gain.connect(filter);
        oscillator.start();
      }

      const lfo = context.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = AUDIO.lfoRate;
      const lfoGain = context.createGain();
      lfoGain.gain.value = AUDIO.filterFrequency * AUDIO.lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      if (context.state === 'suspended') context.resume();
    } catch {
      context = null;
      master = null;
    }
  }

  function setLevel(level) {
    if (!context || !master) return;
    master.gain.setTargetAtTime(level, context.currentTime, AUDIO.levelSmooth);
  }

  function tone(frequency, gainValue, delay) {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const envelope = context.createGain();
    const start = context.currentTime + delay;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gainValue, start + AUDIO.chimeAttack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + AUDIO.chimeAttack + AUDIO.chimeRelease);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + AUDIO.chimeAttack + AUDIO.chimeRelease + AUDIO.chimeTail);
  }

  function chime() {
    if (!context || !master) return;
    tone(AUDIO.chimeFrequency, AUDIO.chimePeak, 0);
    tone(AUDIO.chimeHarmonic, AUDIO.chimePeak * AUDIO.chimeHarmonicGain, AUDIO.chimeAttack);
  }

  return { start, setLevel, chime };
}
