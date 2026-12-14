// Procedural fish portraits: every species is drawn from its shape, pattern
// and palette, so a Crown Manta never looks like a Mud Minnow. Used for the
// hooked fish, catch cards, the collection log and shop-side previews.

export function fishDimensions(species, length) {
  const ratio = [0.42, 0.26, 0.5, 0.16, 0.3, 0.55][species.shape] || 0.35;
  return { w: length, h: length * ratio };
}

// Draws a fish centred at (x, y), head pointing right when flip=false.
// bend flexes the body (thrashing on the line); tailPhase wags the tail.
export function drawFish(ctx, species, x, y, length, opts = {}) {
  const { flip = false, bend = 0, tailPhase = 0, silhouette = false, alpha = 1 } = opts;
  const { w, h } = fishDimensions(species, length);
  const [body, belly, accent] = silhouette ? ["#22303a", "#22303a", "#22303a"] : species.colors;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(bend * 0.35);
  const wag = Math.sin(tailPhase) * h * 0.22;

  if (species.shape === 2) drawRayBody(ctx, w, h, body, belly, accent, species, wag);
  else if (species.shape === 3) drawEelBody(ctx, w, h, body, belly, accent, tailPhase);
  else drawClassicBody(ctx, w, h, body, belly, accent, species, wag);

  if (!silhouette) drawPattern(ctx, species, w, h, accent);
  if (!silhouette) drawEyeAndGill(ctx, species, w, h);
  ctx.restore();
}

function bodyPath(ctx, w, h, shape) {
  const nose = w * 0.5, tailBase = -w * 0.34;
  const top = shape === 5 ? -h * 0.55 : -h * 0.5;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(w * 0.28, top, -w * 0.05, top * 1.05, tailBase, -h * 0.14);
  ctx.lineTo(tailBase, h * 0.14);
  ctx.bezierCurveTo(-w * 0.05, -top * 1.02, w * 0.28, -top * 0.92, nose, 0);
  ctx.closePath();
}

function drawClassicBody(ctx, w, h, body, belly, accent, species, wag) {
  // Tail fin (forked for torpedo/shark shapes, fan for deep bodies).
  ctx.fillStyle = accent;
  ctx.globalAlpha *= 0.9;
  ctx.beginPath();
  const tx = -w * 0.34;
  if (species.shape === 1 || species.shape === 4) {
    ctx.moveTo(tx, 0);
    ctx.quadraticCurveTo(-w * 0.52, -h * 0.62 + wag, -w * 0.56, -h * 0.66 + wag);
    ctx.quadraticCurveTo(-w * 0.46, -h * 0.1 + wag * 0.6, -w * 0.44, wag * 0.6);
    ctx.quadraticCurveTo(-w * 0.46, h * 0.34 + wag, -w * 0.54, h * 0.5 + wag);
    ctx.quadraticCurveTo(-w * 0.44, h * 0.28, tx, h * 0.1);
  } else {
    ctx.moveTo(tx, -h * 0.16);
    ctx.quadraticCurveTo(-w * 0.58, -h * 0.5 + wag, -w * 0.6, wag);
    ctx.quadraticCurveTo(-w * 0.58, h * 0.5 + wag, tx, h * 0.16);
  }
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha /= 0.9;

  // Dorsal fin.
  ctx.fillStyle = accent;
  ctx.beginPath();
  if (species.shape === 4) {
    ctx.moveTo(-w * 0.02, -h * 0.44);
    ctx.quadraticCurveTo(w * 0.02, -h * 0.95, w * 0.12, -h * 0.98);
    ctx.quadraticCurveTo(w * 0.1, -h * 0.6, w * 0.2, -h * 0.4);
  } else {
    ctx.moveTo(-w * 0.24, -h * 0.42);
    ctx.quadraticCurveTo(-w * 0.02, -h * 0.86, w * 0.16, -h * 0.46);
    ctx.quadraticCurveTo(-w * 0.04, -h * 0.52, -w * 0.24, -h * 0.42);
  }
  ctx.closePath(); ctx.fill();

  // Body with belly gradient.
  const grad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  bodyPath(ctx, w, h, species.shape);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(10,30,40,0.35)"; ctx.lineWidth = Math.max(1, w * 0.008); ctx.stroke();

  // Pectoral fin.
  ctx.fillStyle = accent;
  ctx.globalAlpha *= 0.85;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, h * 0.12);
  ctx.quadraticCurveTo(w * 0.02, h * 0.52, -w * 0.08, h * 0.56);
  ctx.quadraticCurveTo(w * 0.04, h * 0.3, w * 0.16, h * 0.12);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha /= 0.85;
}

function drawRayBody(ctx, w, h, body, belly, accent, species, wag) {
  // Whip tail.
  ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, w * 0.02); ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, 0);
  ctx.quadraticCurveTo(-w * 0.55, wag * 1.6, -w * 0.78, wag * 2.4 + h * 0.2);
  ctx.stroke();
  // Diamond wings.
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, body); grad.addColorStop(1, belly);
  ctx.beginPath();
  ctx.moveTo(w * 0.52, 0);
  ctx.bezierCurveTo(w * 0.34, -h * 0.42, w * 0.05, -h * 0.58, -w * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(-w * 0.34, -h * 0.2, -w * 0.38, 0);
  ctx.quadraticCurveTo(-w * 0.34, h * 0.22, -w * 0.16, h * 0.44);
  ctx.bezierCurveTo(w * 0.08, h * 0.56, w * 0.36, h * 0.4, w * 0.52, 0);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(10,30,40,0.35)"; ctx.lineWidth = Math.max(1, w * 0.008); ctx.stroke();
  // Wing sweep lines.
  ctx.strokeStyle = accent; ctx.globalAlpha *= 0.5; ctx.lineWidth = Math.max(1.6, w * 0.014);
  for (const sgn of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(w * 0.4, sgn * h * 0.08);
    ctx.quadraticCurveTo(w * 0.02, sgn * h * 0.44, -w * 0.3, sgn * h * 0.14);
    ctx.stroke();
  }
  ctx.globalAlpha /= 0.5;
}

function drawEelBody(ctx, w, h, body, belly, accent, tailPhase) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push([w * 0.5 - t * w, Math.sin(tailPhase + t * 5.2) * h * (0.15 + t * 0.85)]);
  }
  ctx.lineCap = "round";
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? body : belly;
    ctx.lineWidth = h * (pass === 0 ? 1.5 : 0.7);
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      const off = pass === 0 ? 0 : h * 0.32;
      if (i === 0) ctx.moveTo(px, py + off); else ctx.lineTo(px, py + off);
    });
    ctx.stroke();
  }
  // Dorsal ridge.
  ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, h * 0.28);
  ctx.beginPath();
  pts.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py - h * 0.7); else ctx.lineTo(px, py - h * 0.7); });
  ctx.stroke();
}

function drawPattern(ctx, species, w, h, accent) {
  ctx.save();
  if (species.shape !== 3) { bodyPath(ctx, w, h, species.shape); ctx.clip(); }
  ctx.fillStyle = accent;
  if (species.pattern === "stripes") {
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 5; i++) {
      const sx = w * 0.3 - i * w * 0.15;
      ctx.beginPath();
      ctx.moveTo(sx, -h * 0.6); ctx.lineTo(sx - w * 0.05, -h * 0.6);
      ctx.lineTo(sx - w * 0.1, h * 0.6); ctx.lineTo(sx - w * 0.05, h * 0.6);
      ctx.closePath(); ctx.fill();
    }
  } else if (species.pattern === "bands") {
    ctx.globalAlpha *= 0.7;
    for (let i = 0; i < 3; i++) ctx.fillRect(w * 0.22 - i * w * 0.24, -h * 0.62, w * 0.11, h * 1.24);
  } else if (species.pattern === "spots") {
    ctx.globalAlpha *= 0.65;
    const spots = [[0.24, -0.2], [0.05, 0.08], [-0.12, -0.26], [-0.24, 0.12], [0.32, 0.16], [-0.02, -0.34], [0.14, 0.3]];
    for (const [sx, sy] of spots) {
      ctx.beginPath(); ctx.arc(sx * w, sy * h, Math.max(2, w * (species.shape === 2 ? 0.02 : 0.035)), 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === "scales") {
    ctx.globalAlpha *= 0.3;
    ctx.strokeStyle = accent; ctx.lineWidth = Math.max(1, w * 0.01);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
      ctx.beginPath();
      ctx.arc(w * 0.34 - col * w * 0.11, -h * 0.3 + row * h * 0.2, w * 0.055, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else if (species.pattern === "glow") {
    ctx.globalAlpha *= 0.95;
    for (let i = 0; i < 6; i++) {
      const gx = w * 0.34 - i * w * 0.13;
      const r = Math.max(2.5, w * 0.028);
      const halo = ctx.createRadialGradient(gx, 0, 0, gx, 0, r * 3.2);
      halo.addColorStop(0, accent); halo.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(gx, 0, r * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(gx, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent;
    }
  }
  ctx.restore();
}

function drawEyeAndGill(ctx, species, w, h) {
  const ex = species.shape === 2 ? w * 0.34 : w * 0.37;
  const ey = species.shape === 2 ? -h * 0.12 : -h * 0.14;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(ex, ey, Math.max(2.5, w * 0.032), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#12242e";
  ctx.beginPath(); ctx.arc(ex + w * 0.008, ey, Math.max(1.5, w * 0.019), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(ex + w * 0.016, ey - w * 0.01, Math.max(0.8, w * 0.007), 0, Math.PI * 2); ctx.fill();
  // Mouth.
  ctx.strokeStyle = "rgba(10,30,40,0.55)"; ctx.lineWidth = Math.max(1.2, w * 0.01); ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(w * 0.47, h * 0.05, w * 0.045, Math.PI * 0.55, Math.PI * 1.25);
  ctx.stroke();
  // Gill curve.
  ctx.strokeStyle = "rgba(10,30,40,0.3)";
  ctx.beginPath();
  ctx.arc(w * 0.3, 0, h * 0.42, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();
}
