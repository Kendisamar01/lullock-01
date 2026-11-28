import { MOTION, SESSION } from './config.js';
import { activePiece, wakePiece } from './pieces.js';
import { stepBreathing, stepClosing } from './breathing.js';
import { clampUnit } from './dimming.js';

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function beginSettle(state, piece, events) {
  piece.status = 'settling';
  piece.settleFrom = piece.offset;
  piece.settleTime = 0;
  state.settle = { index: state.activeIndex, from: piece.offset, time: 0 };
  state.velocity = 0;
  state.dragTarget = 0;
  events.chime = true;
}

function advanceSettle(state, dt, events) {
  const settle = state.settle;
  const piece = state.pieces[settle.index];
  settle.time += dt;
  piece.settleTime = settle.time;
  const progress = clampUnit(settle.time / MOTION.settleDuration);
  const eased = progress * progress * (3 - 2 * progress);
  piece.offset = settle.from * (1 - eased);
  piece.glow = MOTION.settleGlow * Math.sin(Math.PI * progress);
  if (progress >= 1) {
    piece.offset = 0;
    piece.settleTime = 0;
    piece.glow = 0;
    piece.status = 'settled';
    state.settle = null;
    state.settledCount += 1;
    state.dimTarget = state.settledCount / state.pieces.length;
    state.playPause = SESSION.wakePause;
    events.settle = true;
  }
}

function stepTurning(state, keyDirection, dt, events) {
  const piece = activePiece(state);
  if (!piece || piece.status !== 'active') return;
  let turn = clamp(keyDirection, -1, 1);
  const dragError = state.dragTarget - piece.offset;
  if (Math.abs(dragError) > MOTION.dragDeadzone) {
    const dragTurn = clamp(dragError / MOTION.dragSpan, -1, 1);
    if (Math.abs(dragTurn) > Math.abs(turn)) turn = dragTurn;
  }
  const target = turn * MOTION.maxSpeed;
  const rate = turn === 0 ? MOTION.stopRate : MOTION.turnRate;
  state.velocity += (target - state.velocity) * (1 - Math.exp(-dt * rate));
  piece.offset += state.velocity * dt;
  piece.glow = Math.min(1, Math.abs(state.velocity) / MOTION.maxSpeed) * 0.16;
  if (Math.abs(piece.offset) <= MOTION.tolerance) beginSettle(state, piece, events);
}

export function stepSession(state, keyDirection, dt) {
  const events = { chime: false, settle: false, phase: '' };
  state.time += dt;
  state.dim += (state.dimTarget - state.dim) * (1 - Math.exp(-dt / MOTION.dimTime));

  if (state.phase === 'play') {
    if (state.settle) {
      advanceSettle(state, dt, events);
    } else if (state.playPause > 0) {
      state.playPause -= dt;
      if (state.playPause <= 0) {
        wakePiece(state, state.settledCount);
        if (state.phase !== 'play') events.phase = 'breath';
      }
    } else {
      stepTurning(state, keyDirection, dt, events);
    }
  } else if (state.phase === 'breath') {
    events.phase = stepBreathing(state, dt);
  } else if (state.phase === 'close') {
    events.phase = stepClosing(state, dt);
  }
  return events;
}
