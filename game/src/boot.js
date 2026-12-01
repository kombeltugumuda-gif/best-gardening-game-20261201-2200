// Willowmere Garden — boot and game loop.
// One job: build the garden, wire the canvas to input, and paint frames
// until the page closes. It also stages screenshot scenes (?shot=) and
// tells the screenshot tool when the frame is ready.

import { newGarden } from './garden.js';
import { renderAll } from './draw.js';
import { clickAt, keyPressed, locateHover } from './controls.js';
import { playSound } from './sound.js';
import { stageScene } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam > 0 ? seedParam : 20261201;

const garden = newGarden(seed);
const shot = params.get('shot');
if (shot) {
  try {
    stageScene(garden, shot);
  } catch (err) {
    window.__shotError = `scene ${shot} failed: ${err.message}`;
  }
}

function sfx(name) {
  playSound(garden, name);
}

function pointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = pointerPos(event);
  garden.pointer = { x: p.x, y: p.y, inside: true };
  garden.hover = locateHover(garden, p.x, p.y);
});
canvas.addEventListener('mouseleave', () => {
  garden.pointer = { x: -100, y: -100, inside: false };
  garden.hover = null;
});
canvas.addEventListener('mousedown', (event) => {
  const p = pointerPos(event);
  clickAt(garden, p.x, p.y, sfx);
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  keyPressed(garden, event.key, sfx);
});

let last = performance.now();
let frames = 0;
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  // Age the transient bits: notices, popups, sparks.
  for (const n of garden.notices) n.life -= dt;
  garden.notices = garden.notices.filter((n) => n.life > 0);
  for (const p of garden.popups) {
    p.life -= dt;
    p.y -= 26 * dt;
  }
  garden.popups = garden.popups.filter((p) => p.life > 0);
  for (const s of garden.sparks) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 130 * dt;
  }
  garden.sparks = garden.sparks.filter((s) => s.life > 0);
  try {
    renderAll(ctx, garden, t);
  } catch (err) {
    window.__shotError = `render failed: ${err.message}`;
  }
  status.textContent = garden.note;
  frames += 1;
  if (frames === 3) window.__shotReady = true;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
