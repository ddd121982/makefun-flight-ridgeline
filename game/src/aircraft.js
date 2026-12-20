// aircraft.js — the player's plane in chase view: fuselage, wings
// that bank with the turn, spinning prop, lit cockpit and nav lights.

export function drawAircraft(ctx, state, timeMs) {
  const cx = 640 + state.bank * 90;
  const cy = 520 - state.pitch * 60 + Math.sin(timeMs / 420) * 4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.bank * 0.42);

  // soft shadow far below on the valley floor
  ctx.fillStyle = "rgba(20,40,24,0.30)";
  ctx.beginPath();
  ctx.ellipse(0, 168 - state.altitude * 0.05, 120, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // tail fin and stabilisers
  ctx.fillStyle = "#c23b2e";
  ctx.beginPath();
  ctx.moveTo(-16, -58); ctx.lineTo(0, -118); ctx.lineTo(20, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8eef4";
  ctx.fillRect(-19, -78, 38, 9);
  ctx.fillStyle = "#d8e2ec";
  ctx.beginPath();
  ctx.moveTo(-96, -34); ctx.lineTo(96, -34); ctx.lineTo(72, -14);
  ctx.lineTo(-72, -14); ctx.closePath(); ctx.fill();

  // main wings with red tips, foreshortened by the bank
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, "#b9c9d8");
  wing.addColorStop(0.5, "#eef3f8");
  wing.addColorStop(1, "#b9c9d8");
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-338, 26); ctx.lineTo(-58, -8); ctx.lineTo(58, -8);
  ctx.lineTo(338, 26); ctx.lineTo(300, 52); ctx.lineTo(60, 30);
  ctx.lineTo(-60, 30); ctx.lineTo(-300, 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c23b2e";
  ctx.beginPath();
  ctx.moveTo(-338, 26); ctx.lineTo(-286, 18); ctx.lineTo(-258, 46);
  ctx.lineTo(-300, 52); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(338, 26); ctx.lineTo(286, 18); ctx.lineTo(258, 46);
  ctx.lineTo(300, 52); ctx.closePath(); ctx.fill();
  // aileron lines
  ctx.strokeStyle = "rgba(90,110,130,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-250, 20); ctx.lineTo(-90, 4);
  ctx.moveTo(250, 20); ctx.lineTo(90, 4);
  ctx.stroke();

  // fuselage, nose away from camera
  const body = ctx.createLinearGradient(0, -90, 0, 60);
  body.addColorStop(0, "#f4f8fb");
  body.addColorStop(0.6, "#dbe5ee");
  body.addColorStop(1, "#aebfd0");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.bezierCurveTo(40, -70, 46, -6, 38, 44);
  ctx.bezierCurveTo(30, 74, -30, 74, -38, 44);
  ctx.bezierCurveTo(-46, -6, -40, -70, 0, -96);
  ctx.fill();
  ctx.fillStyle = "#c23b2e";
  ctx.fillRect(-39, 26, 78, 13);

  // cockpit canopy with pilot silhouette and glint
  const canopy = ctx.createLinearGradient(0, -78, 0, -6);
  canopy.addColorStop(0, "#9fd4f2");
  canopy.addColorStop(1, "#2e5f86");
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.bezierCurveTo(27, -62, 31, -22, 24, 2);
  ctx.bezierCurveTo(14, 16, -14, 16, -24, 2);
  ctx.bezierCurveTo(-31, -22, -27, -62, 0, -80);
  ctx.fill();
  ctx.fillStyle = "rgba(24,36,52,0.85)";
  ctx.beginPath(); ctx.arc(0, -26, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-15, -16, 30, 22);
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -64); ctx.lineTo(-8, -18); ctx.stroke();

  // prop blur disc at the nose
  ctx.fillStyle = "rgba(220,232,244,0.30)";
  ctx.beginPath(); ctx.ellipse(0, -98, 74, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(240,248,255,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -98, 74, 13, 0, 0, Math.PI * 2); ctx.stroke();

  // navigation lights: red left, green right, strobe on the tail
  const blink = Math.floor(timeMs / 600) % 2 === 0;
  ctx.fillStyle = "#ff5040";
  ctx.beginPath(); ctx.arc(-332, 34, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3fe07a";
  ctx.beginPath(); ctx.arc(332, 34, 7, 0, Math.PI * 2); ctx.fill();
  if (blink) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(2, -116, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
