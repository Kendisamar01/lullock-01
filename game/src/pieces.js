import { PUZZLE } from './config.js';
import { createRandom } from './random.js';

function makePieces(seed) {
  const random = createRandom(seed ^ PUZZLE.driftSalt);
  const pieces = [];
  for (let ringIndex = 0; ringIndex < PUZZLE.rings.length; ringIndex += 1) {
    const ring = PUZZLE.rings[ringIndex];
    const sector = (Math.PI * 2) / ring.count;
    for (let index = 0; index < ring.count; index += 1) {
      const drift = ring.driftMin + random() * (ring.driftMax - ring.driftMin);
      const sign = random() < 0.5 ? -1 : 1;
      pieces.push({
        ringIndex,
        slot: ring.offset + index * sector,
        halfWidth: (sector - ring.gap) / 2,
        inner: ring.inner,
        outer: ring.outer,
        drift,
        sign,
        offset: 0,
        status: 'rest',
        settleTime: 0,
        settleFrom: 0,
        glow: 0,
      });
    }
  }
  return pieces;
}

export function createSession(seed) {
  const session = {
    seed,
    pieces: makePieces(seed),
    activeIndex: -1,
    settledCount: 0,
    phase: 'play',
    playPause: 0,
    velocity: 0,
    dragTarget: 0,
    settle: null,
    dim: 0,
    dimTarget: 0,
    time: 0,
    breathTime: 0,
    closeTime: 0,
  };
  wakePiece(session, 0);
  return session;
}

export function wakePiece(session, index) {
  const piece = session.pieces[index];
  if (!piece) {
    session.activeIndex = -1;
    session.phase = 'breath';
    session.breathTime = 0;
    return;
  }
  piece.status = 'active';
  piece.offset = piece.drift * piece.sign;
  piece.glow = 0;
  session.activeIndex = index;
  session.velocity = 0;
  session.dragTarget = 0;
}

export function activePiece(session) {
  return session.activeIndex < 0 ? null : session.pieces[session.activeIndex];
}
