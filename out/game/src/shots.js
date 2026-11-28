import { SHOT, STEP } from './config.js';
import { createSession, activePiece } from './pieces.js';
import { stepSession } from './motion.js';
import { SCREEN_SESSION } from './render.js';

function autopilot(state) {
  const piece = activePiece(state);
  if (!piece) return 0;
  if (piece.offset > 0) return -1;
  if (piece.offset < 0) return 1;
  return 0;
}

function advance(state, seconds, pilot) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    stepSession(state, pilot ? autopilot(state) : 0, STEP);
  }
}

function advanceUntil(state, done) {
  for (let index = 0; index < SHOT.maxSteps && !done(); index += 1) {
    stepSession(state, autopilot(state), STEP);
  }
}

export function stageShot(name) {
  const state = createSession(SHOT.seed);
  if (name === 'dimming') {
    advanceUntil(state, () => state.settledCount >= SHOT.dimmingSettles);
    advance(state, SHOT.dimmingTail, false);
  } else if (name === 'breathing') {
    advanceUntil(state, () => state.phase === 'breath');
    advance(state, SHOT.breathInto, false);
  } else if (name === 'close') {
    advanceUntil(state, () => state.phase === 'close');
    advance(state, SHOT.closeInto, false);
  } else {
    advance(state, SHOT.startIdle, false);
  }
  return { state, screen: SCREEN_SESSION };
}
