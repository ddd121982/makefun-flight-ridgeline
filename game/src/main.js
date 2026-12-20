// main.js — Ridgeline Runner: flight model, mission logic and input.
// Thread 8 sky rings over the river valley, manage fuel and hull,
// then land on runway 27. Throttle and turn discipline decide the
// score: rings pay more when flown centred and fast, hard arrivals
// and ridge scrapes cost hull, and an empty tank ends the sortie.

import { drawWorld } from "./terrain.js";
import { drawAircraft } from "./aircraft.js";
import { drawHud } from "./hud.js";

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const briefing = document.getElementById("briefing");

const RING_PLAN = [
  { at: 420, x: 0, alt: 1450 }, { at: 900, x: -55, alt: 1620 },
  { at: 1400, x: 48, alt: 1380 }, { at: 1950, x: -38, alt: 1700 },
  { at: 2500, x: 62, alt: 1500 }, { at: 3080, x: -64, alt: 1330 },
  { at: 3680, x: 30, alt: 1580 }, { at: 4280, x: 0, alt: 1200 },
];

function freshState() {
  return {
    phase: "briefing", distance: 0, lateral: 0, altitude: 1420,
    speed: 118, heading: 270, bank: 0, pitch: 0, throttle: 0.62,
    fuel: 1, hull: 1, score: 0, ringsDone: 0,
    rings: RING_PLAN.map((r) => ({ ...r, done: false })),
    rangeToRunway: 5200,
  };
}

let state = freshState();
const keys = new Set();
let mouseSteer = null;

// Screenshot/demo scenes: ?scene=ring|final|title presets a real
// mid-flight state so the maker's screenshots show the game flown.
const scene = new URLSearchParams(location.search).get("scene");
if (scene === "ring" || scene === "final") {
  state.phase = "flying";
  briefing.style.display = "none";
  if (scene === "ring") {
    Object.assign(state, {
      distance: 1010, lateral: -18, altitude: 1540, speed: 132,
      heading: 268, bank: -0.34, pitch: 0.12, fuel: 0.78, score: 640,
      ringsDone: 2, rangeToRunway: 4020,
    });
    state.rings[0].done = state.rings[1].done = true;
  } else {
    Object.assign(state, {
      distance: 4520, lateral: 4, altitude: 860, speed: 96,
      heading: 270, bank: 0.05, pitch: -0.22, fuel: 0.31, hull: 0.86,
      score: 2870, ringsDone: 8, rangeToRunway: 680,
    });
    for (const r of state.rings) r.done = true;
  }
}

function launch() {
  if (state.phase === "briefing") {
    state.phase = "flying";
    briefing.style.display = "none";
  }
}
document.getElementById("launch").addEventListener("click", launch);

addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key === "Enter") launch();
  if (e.key.toLowerCase() === "r" && state.phase !== "flying") {
    state = freshState();
    briefing.style.display = "";
  }
  if (["arrowup", "arrowdown", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouseSteer = {
    bank: ((e.clientX - r.left) / r.width - 0.5) * 1.6,
    pitch: (0.5 - (e.clientY - r.top) / r.height) * 1.4,
  };
});
canvas.addEventListener("pointerleave", () => { mouseSteer = null; });

function step(dt) {
  if (state.phase !== "flying") return;
  const s = state;
  if (keys.has("w")) s.throttle = Math.min(1, s.throttle + dt * 0.55);
  if (keys.has("s")) s.throttle = Math.max(0.08, s.throttle - dt * 0.55);
  const targetSpeed = 52 + s.throttle * 128 - (keys.has(" ") ? 34 : 0);
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.7);

  let bankIn = (keys.has("a") ? -1 : 0) + (keys.has("d") ? 1 : 0);
  let pitchIn = (keys.has("arrowup") ? 1 : 0) + (keys.has("arrowdown") ? -1 : 0);
  if (mouseSteer && !bankIn && !pitchIn) {
    bankIn = Math.max(-1, Math.min(1, mouseSteer.bank));
    pitchIn = Math.max(-1, Math.min(1, mouseSteer.pitch));
  }
  s.bank += (bankIn * 0.85 - s.bank) * Math.min(1, dt * 3.2);
  s.pitch += (pitchIn * 0.7 - s.pitch) * Math.min(1, dt * 3.2);
  s.heading = (s.heading + s.bank * dt * 26 + 360) % 360;
  s.lateral += s.bank * s.speed * dt * 0.42;
  s.altitude += (s.pitch * 560 - Math.max(0, 84 - s.speed) * 4.2) * dt;
  s.distance += s.speed * dt * 1.55;
  s.rangeToRunway = Math.max(0, 5200 - s.distance);
  s.fuel -= dt * (0.006 + s.throttle * 0.013);
  if (s.fuel <= 0) { s.fuel = 0; s.throttle = 0.08; }

  // ridge scrape: too low and too far off the valley centreline
  if (s.altitude < 620 && Math.abs(s.lateral) > 120) {
    s.hull -= dt * 0.22;
    s.altitude = 620;
  }
  if (s.altitude < 240) {
    const gentle = s.speed < 104 && Math.abs(s.bank) < 0.3
      && s.ringsDone === s.rings.length && s.rangeToRunway < 900;
    s.phase = gentle ? "landed" : "crashed";
    if (gentle) s.score += Math.round(400 + s.fuel * 500 + s.hull * 300);
    s.altitude = Math.max(180, s.altitude);
  }
  if (s.hull <= 0) { s.hull = 0; s.phase = "crashed"; }
  s.altitude = Math.min(3200, s.altitude);

  const ring = s.rings[s.ringsDone];
  if (ring && s.distance >= ring.at) {
    const dx = Math.abs(s.lateral - ring.x);
    const da = Math.abs(s.altitude - ring.alt);
    if (dx < 58 && da < 190) {
      ring.done = true;
      s.score += Math.round(220 + s.speed - dx * 1.6 - da * 0.35);
    } else {
      s.score += 25; // missed gate: token points, no second pass
    }
    s.ringsDone += 1;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  drawWorld(ctx, state);
  drawAircraft(ctx, state, now);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
