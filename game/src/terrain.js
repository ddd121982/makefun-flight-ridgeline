// terrain.js — everything the pilot sees outside the aircraft:
// dusk sky, layered ridges, the river valley floor, pine slopes,
// the village, runway 27 and the sky rings of the current mission.

export const VIEW = { w: 1280, h: 720, horizon: 330 };

function ridge(ctx, baseY, amp, colour, seed, shift) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon + 40);
  for (let x = 0; x <= VIEW.w; x += 16) {
    const t = (x + shift) / 190 + seed;
    const y = baseY - Math.abs(Math.sin(t)) * amp
      - Math.sin(t * 2.7 + seed) * amp * 0.28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.w, VIEW.horizon + 40);
  ctx.closePath();
  ctx.fill();
}

function snowCaps(ctx, baseY, amp, seed, shift) {
  ctx.fillStyle = "rgba(244,249,255,0.9)";
  for (let x = 30; x < VIEW.w; x += 190) {
    const t = (x + shift) / 190 + seed;
    const peakY = baseY - Math.abs(Math.sin(t)) * amp
      - Math.sin(t * 2.7 + seed) * amp * 0.28;
    if (peakY > baseY - amp * 0.62) continue;
    ctx.beginPath();
    ctx.moveTo(x - 34, peakY + 30);
    ctx.lineTo(x, peakY - 2);
    ctx.lineTo(x + 34, peakY + 30);
    ctx.lineTo(x + 12, peakY + 20);
    ctx.lineTo(x, peakY + 30);
    ctx.lineTo(x - 14, peakY + 19);
    ctx.closePath();
    ctx.fill();
  }
}

function pine(ctx, x, y, s, tone) {
  ctx.fillStyle = tone;
  for (let i = 0; i < 3; i++) {
    const w = (26 - i * 6) * s;
    const top = y - (34 + i * 20) * s;
    ctx.beginPath();
    ctx.moveTo(x - w, y - i * 16 * s);
    ctx.lineTo(x + w, y - i * 16 * s);
    ctx.lineTo(x, top);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#5a3d24";
  ctx.fillRect(x - 2.4 * s, y - 4 * s, 4.8 * s, 7 * s);
}

function village(ctx, shift) {
  const houses = [
    [150, 486, "#e8dcc4", "#a4442f"], [214, 502, "#f2e7d0", "#7c4a2d"],
    [292, 480, "#e2d2b2", "#96402c"], [980, 492, "#efe3c8", "#a4442f"],
    [1052, 508, "#e8dcc4", "#6e452a"], [1124, 484, "#f4ead2", "#96402c"],
  ];
  for (const [hx, hy, wall, roof] of houses) {
    const x = hx - (shift % 40) * 0.4;
    ctx.fillStyle = wall;
    ctx.fillRect(x, hy, 52, 36);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 6, hy + 2);
    ctx.lineTo(x + 26, hy - 24);
    ctx.lineTo(x + 58, hy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd977";
    ctx.fillRect(x + 9, hy + 12, 10, 12);
    ctx.fillRect(x + 32, hy + 12, 10, 12);
  }
  // church spire on the left bank
  ctx.fillStyle = "#f6efdd";
  ctx.fillRect(392, 452, 30, 66);
  ctx.fillStyle = "#44586e";
  ctx.beginPath();
  ctx.moveTo(386, 454); ctx.lineTo(407, 402); ctx.lineTo(428, 454);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd977";
  ctx.fillRect(401, 472, 12, 18);
}

function runway(ctx, state) {
  // Runway 27 straight ahead, widening as the aircraft closes in.
  const near = 1 - Math.min(1, state.rangeToRunway / 2600);
  const cx = VIEW.w / 2 - state.lateral * 2.4;
  const topY = VIEW.horizon + 26 + near * 60;
  const topW = 26 + near * 90;
  const botW = 190 + near * 430;
  ctx.fillStyle = "#39424e";
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY);
  ctx.lineTo(cx + topW, topY);
  ctx.lineTo(cx + botW, VIEW.h);
  ctx.lineTo(cx - botW, VIEW.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f4f8ff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - topW, topY); ctx.lineTo(cx - botW, VIEW.h);
  ctx.moveTo(cx + topW, topY); ctx.lineTo(cx + botW, VIEW.h);
  ctx.stroke();
  // threshold bars and centreline dashes in perspective
  ctx.fillStyle = "#f4f8ff";
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const tx = cx + i * topW * 0.24;
    ctx.fillRect(tx - 3, topY + 4, 6, 16 + near * 22);
  }
  for (let i = 0; i < 6; i++) {
    const t = (i + (state.distance % 90) / 90) / 6;
    const y = topY + (VIEW.h - topY) * t * t;
    const wDash = 3 + t * 14;
    ctx.fillRect(cx - wDash / 2, y, wDash, 8 + t * 42);
  }
  // approach lights
  for (let i = 0; i < 5; i++) {
    const t = i / 5;
    const y = topY - 8 - t * 30;
    const r = 4 - t * 2;
    ctx.fillStyle = i % 2 ? "#7ee2a8" : "#ffd977";
    ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function skyRing(ctx, ring, state) {
  const dz = ring.at - state.distance;
  if (dz < -40 || dz > 1500) return;
  const scale = 900 / (dz + 220);
  const x = VIEW.w / 2 + (ring.x - state.lateral) * scale * 2.2;
  const y = VIEW.horizon + 40 - (ring.alt - state.altitude) * scale * 0.55;
  const r = Math.max(6, 120 * scale);
  const next = ring === state.rings[state.ringsDone];
  ctx.lineWidth = Math.max(3, 13 * scale);
  ctx.strokeStyle = ring.done ? "rgba(126,226,168,0.55)"
    : next ? "#ffc94d" : "rgba(140,200,255,0.75)";
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (next) {
    ctx.strokeStyle = "rgba(255,201,77,0.35)";
    ctx.lineWidth = Math.max(6, 26 * scale);
    ctx.beginPath(); ctx.arc(x, y, r + 14 * scale, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawWorld(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 60);
  sky.addColorStop(0, "#1d3a63");
  sky.addColorStop(0.55, "#5d84b4");
  sky.addColorStop(0.85, "#e8a56b");
  sky.addColorStop(1, "#f7c489");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // low sun with halo
  const sunX = 1010 - state.heading * 1.6;
  const halo = ctx.createRadialGradient(sunX, 238, 8, sunX, 238, 190);
  halo.addColorStop(0, "rgba(255,224,150,0.95)");
  halo.addColorStop(0.25, "rgba(255,190,110,0.55)");
  halo.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, 30, 400, 400);
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath(); ctx.arc(sunX, 238, 42, 0, Math.PI * 2); ctx.fill();

  // clouds drifting with the turn
  ctx.fillStyle = "rgba(255,244,230,0.85)";
  const clouds = [[210, 96, 1], [520, 64, 0.7], [820, 120, 1.2], [1140, 78, 0.8]];
  for (const [cx0, cy, s] of clouds) {
    const cx = ((cx0 - state.distance * 0.12 - state.heading * 3) % 1500 + 1500) % 1500 - 110;
    for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [8, -14, 26]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, r * 1.7 * s, r * 0.62 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const shift = state.heading * 6;
  ridge(ctx, 336, 150, "#7d94b8", 1.7, shift * 0.4);
  snowCaps(ctx, 336, 150, 1.7, shift * 0.4);
  ridge(ctx, 352, 118, "#4d6d8f", 4.2, shift * 0.7);
  ridge(ctx, 372, 92, "#33526e", 8.9, shift);

  // valley floor with fields
  const floor = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  floor.addColorStop(0, "#7fae62");
  floor.addColorStop(0.5, "#5d9247");
  floor.addColorStop(1, "#3f7031");
  ctx.fillStyle = floor;
  ctx.fillRect(0, VIEW.horizon + 34, VIEW.w, VIEW.h - VIEW.horizon);

  // field patches sliding past below
  const patches = ["#8fbc66", "#c9b96a", "#6da354", "#a8c46e"];
  for (let row = 0; row < 5; row++) {
    const y = VIEW.horizon + 60 + row * row * 13 + (state.distance % 40);
    for (let col = 0; col < 6; col++) {
      if ((row + col) % 2) continue;
      ctx.fillStyle = patches[(row * 2 + col) % patches.length];
      const x = col * 230 - 60 + row * 26;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + 190, y + 8);
      ctx.lineTo(x + 230, y + 44 + row * 8); ctx.lineTo(x - 30, y + 36 + row * 8);
      ctx.closePath(); ctx.fill();
    }
  }

  // the river, S-curving down the valley
  ctx.strokeStyle = "#7fc4e8";
  ctx.lineCap = "round";
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = pass ? 13 : 26;
    ctx.strokeStyle = pass ? "#a8dcf5" : "#5fa8d4";
    ctx.beginPath();
    for (let y = VIEW.horizon + 36; y <= VIEW.h; y += 18) {
      const t = (y - VIEW.horizon) / (VIEW.h - VIEW.horizon);
      const x = 300 + Math.sin(t * 4.4 + state.distance * 0.004) * 130 * t
        - state.lateral * 1.4 * t;
      if (y === VIEW.horizon + 36) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  village(ctx, state.distance);

  // pine slopes left and right
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const depth = (i * 173 + state.distance * 2) % 900;
    const t = depth / 900;
    const x = VIEW.w / 2 + side * (300 + t * 420 + (i * 37) % 90);
    const y = VIEW.horizon + 70 + t * 300;
    pine(ctx, x, y, 0.5 + t * 1.5, i % 3 ? "#2c5c38" : "#37704a");
  }

  runway(ctx, state);
  for (const ring of state.rings) skyRing(ctx, ring, state);
}
