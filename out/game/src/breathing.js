import { BREATH, SESSION } from './config.js';
import { clampUnit } from './dimming.js';

function ease(value) {
  const t = clampUnit(value);
  return t * t * (3 - 2 * t);
}

export function cycleSeconds() {
  return BREATH.inhale + BREATH.hold + BREATH.exhale + BREATH.rest;
}

export function breathCue(time) {
  const local = time % cycleSeconds();
  if (local < BREATH.inhale) {
    const progress = ease(local / BREATH.inhale);
    return {
      expansion: progress,
      glow: BREATH.glowRest + (BREATH.glowPeak - BREATH.glowRest) * progress,
      cue: 'breathe in',
    };
  }
  if (local < BREATH.inhale + BREATH.hold) {
    return { expansion: 1, glow: BREATH.glowPeak, cue: 'breathe in' };
  }
  if (local < BREATH.inhale + BREATH.hold + BREATH.exhale) {
    const progress = ease((local - BREATH.inhale - BREATH.hold) / BREATH.exhale);
    return {
      expansion: 1 - progress,
      glow: BREATH.glowPeak - progress * BREATH.exhaleFall,
      cue: 'breathe out',
    };
  }
  return { expansion: 0, glow: BREATH.glowRest, cue: '' };
}

export function haloAlpha(time) {
  return 1 - clampUnit(time / BREATH.haloFade);
}

export function closeFade(time) {
  return clampUnit((time - SESSION.closeHold) / SESSION.fadeOut);
}

export function stepBreathing(state, dt) {
  state.breathTime += dt;
  if (state.breathTime >= cycleSeconds() * BREATH.cycles) {
    state.phase = 'close';
    state.closeTime = 0;
    return 'close';
  }
  return '';
}

export function stepClosing(state, dt) {
  state.closeTime += dt;
  if (state.closeTime >= SESSION.closeHold + SESSION.fadeOut + SESSION.doneHold) {
    state.phase = 'done';
    return 'done';
  }
  return '';
}
