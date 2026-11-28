import { MAX_FRAME, STEP } from './config.js';
import { createSession } from './pieces.js';
import { stepSession } from './motion.js';
import { volumeAt } from './dimming.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_SESSION, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const fixedSeed = Number.isInteger(seedParam) ? seedParam : null;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio(!shot);
let state = createSession(fixedSeed ?? 1);
let screen = SCREEN_TITLE;

function announce(message) {
  status.textContent = message;
}

function newSeed() {
  return fixedSeed ?? Math.floor(Math.random() * 4294967296);
}

function startSession() {
  state = createSession(newSeed());
  screen = SCREEN_SESSION;
  audio.start();
  audio.setLevel(volumeAt(state.dim));
  announce('Lullock. Turn the drifting piece gently until it rests.');
}

function runShot(name) {
  const staged = stageShot(name);
  state = staged.state;
  screen = staged.screen;
  function paint() {
    renderer.draw(state, screen);
    window.__shotReady = true;
    requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(
    canvas,
    renderer.scale,
    (delta) => {
      if (screen === SCREEN_SESSION) state.dragTarget += delta;
    },
  );
  let accumulator = 0;
  let last = performance.now();

  function handleConfirm() {
    if (!input.consumeConfirm()) return;
    if (screen === SCREEN_TITLE) startSession();
    else if (screen === SCREEN_SESSION && state.phase === 'done') {
      screen = SCREEN_TITLE;
      audio.setLevel(0);
      announce('Lullock. A slow puzzle for the end of the day. Press any key to begin.');
    }
  }

  function step() {
    const events = stepSession(state, input.direction(), STEP);
    if (events.chime) audio.chime();
    if (events.settle) announce('A piece rests.');
    if (events.phase === 'breath') announce('Breathe in. Breathe out.');
    else if (events.phase === 'close') announce('Sleep well.');
    else if (events.phase === 'done') {
      announce('The session has ended. Press any key for the title.');
      audio.setLevel(0);
    }
    if (state.phase !== 'done') audio.setLevel(volumeAt(state.dim));
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleConfirm();
    while (accumulator >= STEP) {
      if (screen === SCREEN_SESSION) step();
      accumulator -= STEP;
    }
    renderer.draw(state, screen);
  }

  announce('Lullock. A slow puzzle for the end of the day. Press any key to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
