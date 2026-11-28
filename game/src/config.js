export const FIELD = { width: 1280, height: 720 };

export const STEP = 1 / 60;
export const MAX_FRAME = 0.25;

export const SESSION = {
  pieceCount: 10,
  wakePause: 1.8,
  closeHold: 6,
  fadeOut: 4,
  doneHold: 2,
};

export const MOTION = {
  maxSpeed: 0.019,
  turnRate: 2.6,
  stopRate: 2.1,
  dragScale: 0.0026,
  dragSpan: 0.16,
  dragDeadzone: 0.002,
  tolerance: 0.05,
  settleDuration: 1.5,
  settleGlow: 0.42,
  dimTime: 1.3,
};

export const PUZZLE = {
  centerX: 640,
  centerY: 334,
  driftSalt: 0x6c756c6c,
  rings: [
    { count: 4, inner: 92, outer: 128, offset: -0.18, gap: 0.16, driftMin: 0.62, driftMax: 0.84 },
    { count: 4, inner: 144, outer: 180, offset: 0.58, gap: 0.14, driftMin: 0.62, driftMax: 0.84 },
    { count: 2, inner: 198, outer: 236, offset: 0.16, gap: 0.12, driftMin: 0.42, driftMax: 0.58 },
  ],
};

export const SKY = {
  seed: 770315,
  starCount: 78,
  starTop: 24,
  starBottom: 488,
  starSizeMin: 0.6,
  starSizeMax: 1.8,
  twinkleRate: 0.34,
  twinkleAmount: 0.1,
  horizonY: 568,
  hillStep: 20,
  hills: [
    { amplitude: 22, wavelength: 410, phase: 0.6, base: 24 },
    { amplitude: 15, wavelength: 270, phase: 2.1, base: 12 },
    { amplitude: 9, wavelength: 185, phase: 4.3, base: 4 },
  ],
  hazeRadius: 520,
  hazeAlpha: 0.32,
  hazeFade: 0.35,
  starAlpha: 0.68,
  moonDiscAlpha: 0.82,
};

export const MOON = {
  x: 1046,
  y: 154,
  radius: 32,
  glowRadius: 156,
  glowAlpha: 0.34,
  closeGlowAlpha: 0.52,
};

export const BREATH = {
  cycles: 4,
  inhale: 4,
  hold: 1,
  exhale: 6,
  rest: 1,
  haloMin: 18,
  haloMax: 126,
  haloFade: 2,
  glowRest: 0.3,
  glowPeak: 1,
  exhaleFall: 0.72,
  cueY: 476,
  cueSize: 26,
};

export const VISUAL = {
  slotAlpha: 0.3,
  restAlpha: 0.7,
  settledAlpha: 0.86,
  activeAlpha: 0.96,
  ringLineWidth: 1.6,
  slotLineWidth: 1.2,
  glowBlur: 26,
  activeGlow: 0.24,
  settleGlowPeak: 0.38,
  haloBlur: 34,
  haloLineWidth: 2,
  haloFillAlpha: 0.3,
  haloStrokeAlpha: 0.34,
  haloInnerStop: 0.6,
  haloOuterStop: 1,
  veilAlpha: 0.97,
  closeVeilMax: 0.58,
  titleDim: 0.62,
  guideInset: 7,
  guideAlpha: 0.56,
  circleAlpha: 0.12,
  edgeAlpha: 0.12,
  activeGlowAlpha: 0.3,
  titleVeilAlpha: 0.16,
  titleLineAlpha: 0.82,
  titlePromptAlpha: 0.56,
  whisperAlpha: 0.88,
  doneAlpha: 0.24,
};

export const TYPE = {
  family: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  titleSize: 56,
  titleY: 294,
  titleLineSize: 22,
  titleLineY: 344,
  titlePromptSize: 18,
  titlePromptY: 454,
  doneSize: 20,
  doneY: 642,
  whisperSize: 30,
  whisperY: 386,
};

export const AUDIO = {
  baseLevel: 0.11,
  quietLevel: 0.014,
  dimFloor: 1.25,
  levelSmooth: 1.5,
  filterFrequency: 640,
  pad: [
    { frequency: 110, detune: -4, gain: 0.42 },
    { frequency: 164.81, detune: 3, gain: 0.3 },
    { frequency: 220, detune: -7, gain: 0.22 },
    { frequency: 329.63, detune: 6, gain: 0.12 },
  ],
  lfoRate: 0.07,
  lfoDepth: 0.16,
  chimeFrequency: 392,
  chimeHarmonic: 587.33,
  chimeHarmonicGain: 0.28,
  chimeAttack: 0.08,
  chimeRelease: 2.6,
  chimePeak: 0.14,
  chimeTail: 0.12,
};

export const PALETTE = {
  bright: {
    skyTop: [37, 40, 78],
    skyMid: [70, 65, 104],
    skyLow: [141, 105, 113],
    haze: [214, 154, 126],
    hillFar: [58, 58, 94],
    hillNear: [30, 33, 58],
    star: [246, 229, 207],
    moon: [253, 233, 207],
    ring: [189, 185, 220],
    active: [248, 229, 202],
    settled: [231, 190, 148],
    slot: [133, 132, 170],
    text: [241, 230, 215],
    muted: [186, 174, 178],
    veil: [12, 12, 26],
  },
  dark: {
    skyTop: [8, 9, 23],
    skyMid: [15, 17, 37],
    skyLow: [42, 34, 51],
    haze: [92, 66, 72],
    hillFar: [21, 22, 42],
    hillNear: [10, 11, 25],
    star: [171, 163, 184],
    moon: [218, 201, 188],
    ring: [108, 108, 148],
    active: [196, 183, 186],
    settled: [168, 137, 117],
    slot: [54, 55, 82],
    text: [196, 183, 178],
    muted: [139, 130, 141],
    veil: [5, 6, 14],
  },
};

export const SHOT = {
  seed: 20261128,
  startIdle: 1.2,
  dimmingSettles: 5,
  dimmingTail: 3,
  breathInto: 1.8,
  closeInto: 9.5,
  maxSteps: 90000,
};
