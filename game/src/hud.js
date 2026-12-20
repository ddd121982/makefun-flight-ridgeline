// hud.js — instruments that look flown: altitude and speed tapes,
// heading ribbon, artificial horizon, fuel and hull gauges,
// mission banner and the ring counter.

function tape(ctx, x, y, value, label, unit, step) {
  ctx.fillStyle = "rgba(8,20,38,0.62)";
  ctx.fillRect(x, y, 86, 300);
  ctx.strokeStyle = "rgba(150,200,255,0.5)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, 86, 300);
  ctx.font = "600 15px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  const base = Math.round(value / step) * step;
  for (let i = -4; i <= 4; i++) {
    const v = base + i * step;
    if (v < 0) continue;
    const ty = y + 150 - (v - value) * (300 / (step * 9));
    if (ty < y + 14 || ty > y + 292) continue;
    ctx.fillStyle = i === 0 ? "#ffc94d" : "#cfe2f6";
    ctx.fillText(String(v), x + 43, ty + 5);
    ctx.fillRect(x + 6, ty - 1, 12, 2);
    ctx.fillRect(x + 68, ty - 1, 12, 2);
  }
  ctx.fillStyle = "#ffc94d";
  ctx.beginPath();
  ctx.moveTo(x, y + 150); ctx.lineTo(x - 13, y + 140); ctx.lineTo(x - 13, y + 160);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(8,20,38,0.85)";
  ctx.fillRect(x + 8, y + 132, 70, 36);
  ctx.strokeStyle = "#ffc94d";
  ctx.strokeRect(x + 8, y + 132, 70, 36);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 24px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(String(Math.round(value)), x + 43, y + 159);
  ctx.fillStyle = "#b9d4f5";
  ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`${label} ${unit}`, x + 43, y + 326);
}

function headingRibbon(ctx, heading) {
  const x = 440, y = 26, w = 400;
  ctx.fillStyle = "rgba(8,20,38,0.62)";
  ctx.fillRect(x, y, w, 46);
  ctx.strokeStyle = "rgba(150,200,255,0.5)";
  ctx.strokeRect(x, y, w, 46);
  ctx.font = "700 19px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  const names = { 0: "N", 90: "E", 180: "S", 270: "W" };
  for (let d = -60; d <= 60; d += 15) {
    const deg = ((Math.round(heading / 15) * 15 + d) % 360 + 360) % 360;
    const tx = x + w / 2 + (deg - heading + (deg - heading > 180 ? -360 : deg - heading < -180 ? 360 : 0)) * 3.1;
    if (tx < x + 18 || tx > x + w - 18) continue;
    ctx.fillStyle = names[deg] ? "#ffc94d" : "#cfe2f6";
    ctx.fillText(names[deg] ?? String(Math.round(deg / 10)).padStart(2, "0"), tx, y + 30);
  }
  ctx.fillStyle = "#ffc94d";
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 46); ctx.lineTo(x + w / 2 - 9, y + 60);
  ctx.lineTo(x + w / 2 + 9, y + 60); ctx.closePath(); ctx.fill();
}

function horizonBall(ctx, state) {
  const cx = 640, cy = 624, r = 62;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy);
  ctx.rotate(-state.bank * 0.42);
  ctx.translate(0, state.pitch * 46);
  ctx.fillStyle = "#5d84b4";
  ctx.fillRect(-r - 20, -r - 40, (r + 20) * 2, r + 40);
  ctx.fillStyle = "#7a5a36";
  ctx.fillRect(-r - 20, 0, (r + 20) * 2, r + 40);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-r - 20, -1.5, (r + 20) * 2, 3);
  ctx.restore();
  ctx.strokeStyle = "rgba(150,200,255,0.7)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#ffc94d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy); ctx.lineTo(cx - 10, cy);
  ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 34, cy);
  ctx.stroke();
  ctx.fillStyle = "#ffc94d";
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
}

function gauge(ctx, x, y, label, fraction, colour) {
  ctx.fillStyle = "rgba(8,20,38,0.62)";
  ctx.fillRect(x, y, 196, 40);
  ctx.strokeStyle = "rgba(150,200,255,0.5)";
  ctx.strokeRect(x, y, 196, 40);
  ctx.fillStyle = "#b9d4f5";
  ctx.font = "700 15px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x + 12, y + 26);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(x + 76, y + 12, 106, 16);
  ctx.fillStyle = fraction < 0.22 ? "#ff5040" : colour;
  ctx.fillRect(x + 76, y + 12, 106 * Math.max(0, Math.min(1, fraction)), 16);
}

export function drawHud(ctx, state) {
  tape(ctx, 34, 150, state.speed, "SPEED", "kt", 20);
  tape(ctx, 1160, 150, state.altitude, "ALT", "ft", 200);
  headingRibbon(ctx, state.heading);
  horizonBall(ctx, state);
  gauge(ctx, 34, 640, "FUEL", state.fuel, "#ffc94d");
  gauge(ctx, 1050, 640, "HULL", state.hull, "#7ee2a8");

  // mission banner and ring counter
  ctx.fillStyle = "rgba(8,20,38,0.62)";
  ctx.fillRect(330, 96, 620, 44);
  ctx.strokeStyle = "rgba(150,200,255,0.5)";
  ctx.strokeRect(330, 96, 620, 44);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 20px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  const ringsLeft = state.rings.length - state.ringsDone;
  const banner = state.phase === "landed" ? "Touchdown on runway 27 — sortie complete"
    : state.phase === "crashed" ? "Hull gone — press R to fly again"
    : ringsLeft > 0 ? `Thread the gold ring · ${state.ringsDone} of ${state.rings.length} flown`
    : `All rings flown — land on runway 27 · ${Math.max(0, Math.round(state.rangeToRunway))} m`;
  ctx.fillText(banner, 640, 125);

  ctx.font = "700 21px 'Segoe UI', system-ui, sans-serif";
  ctx.fillStyle = "#ffc94d";
  ctx.textAlign = "left";
  ctx.fillText(`SCORE ${state.score}`, 36, 56);
  ctx.fillStyle = "#cfe2f6";
  ctx.font = "600 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("W/S throttle · A/D bank · ↑/↓ climb · Space brake", 36, 84);
}
