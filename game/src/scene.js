// Scene renderer: sky, sun and moon, biome backdrops for all 6 spots, the
// cross-section water with visible fish shadows, the dock, the angler and
// the bending rod, the line, bobber, ripples and splash particles.

import { SPOTS } from "./data.js";
import { drawFish } from "./fish-art.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WATER_Y = 452;
export const ANGLER_X = 252;
export const DECK_Y = 432;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lerp(a, b, t) { return a + (b - a) * t; }
function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mixHex(a, b, t) {
  const ca = hexRgb(a), cb = hexRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(",")})`;
}

// Sky keyframes across the fishing day (06:00-21:00).
const SKY_KEYS = [
  { h: 6, top: "#5c7fae", mid: "#f4b48a", low: "#fde3c0", sun: "#ffd9a0" },
  { h: 8.5, top: "#4a9fd8", mid: "#9fd4ec", low: "#e8f6f4", sun: "#fff3c4" },
  { h: 15.5, top: "#3d94d4", mid: "#8ecdea", low: "#e2f4ee", sun: "#fff3c4" },
  { h: 18.2, top: "#5c6aae", mid: "#f49a6a", low: "#ffd9a8", sun: "#ffb84d" },
  { h: 19.6, top: "#2c3560", mid: "#8a5a7d", low: "#e88a6a", sun: "#ff9a5c" },
  { h: 21, top: "#101a33", mid: "#24304f", low: "#3d4a63", sun: "#e8eef8" },
];
function skyAt(hour) {
  let a = SKY_KEYS[0], b = SKY_KEYS[SKY_KEYS.length - 1];
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    if (hour >= SKY_KEYS[i].h && hour <= SKY_KEYS[i + 1].h) { a = SKY_KEYS[i]; b = SKY_KEYS[i + 1]; break; }
  }
  const t = Math.min(1, Math.max(0, (hour - a.h) / Math.max(0.001, b.h - a.h)));
  return { top: mixHex(a.top, b.top, t), mid: mixHex(a.mid, b.mid, t), low: mixHex(a.low, b.low, t), sun: mixHex(a.sun, b.sun, t) };
}

export function drawScene(ctx, state, t) {
  const spot = SPOTS[state.spot];
  const sky = skyAt(state.hour);
  drawSky(ctx, state, sky, t);
  drawBackdrop(ctx, state, spot, t);
  drawWater(ctx, state, spot, t);
  drawUnderwaterLife(ctx, state, t);
  drawDockAndAngler(ctx, state, spot, t);
  drawLineAndBobber(ctx, state, t);
  drawParticles(ctx, state);
  if (state.weather === 2) drawRain(ctx, t);
}

function drawSky(ctx, state, sky, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.top); grad.addColorStop(0.62, sky.mid); grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, WATER_Y);
  const dayT = Math.min(1, Math.max(0, (state.hour - 6) / 14.5));
  const sunX = lerp(180, 1120, dayT);
  const sunY = WATER_Y - 60 - Math.sin(dayT * Math.PI) * 300;
  const night = state.hour > 19.4;
  if (night) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173) % VIEW_W, sy = (i * 97) % 300;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      ctx.globalAlpha = 0.35 + tw * 0.6;
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
    // Moon with crescent shadow.
    ctx.fillStyle = "#f4f0dc";
    ctx.beginPath(); ctx.arc(1080, 96, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(1096, 86, 30, 0, Math.PI * 2); ctx.fill();
    if (state.spot === 4) drawAurora(ctx, t);
  } else {
    const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
    halo.addColorStop(0, "rgba(255,230,170,0.85)");
    halo.addColorStop(1, "rgba(255,230,170,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.fillStyle = sky.sun;
    ctx.beginPath(); ctx.arc(sunX, sunY, 40, 0, Math.PI * 2); ctx.fill();
  }
  // Clouds.
  ctx.fillStyle = night ? "rgba(40,52,80,0.8)" : "rgba(255,255,255,0.88)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 280 + t * (6 + i * 2)) % (VIEW_W + 320)) - 160;
    const cy = 52 + (i % 3) * 44;
    cloud(ctx, cx, cy, 0.8 + (i % 3) * 0.28);
  }
  // Birds.
  if (!night) {
    ctx.strokeStyle = "rgba(30,50,70,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 330 + t * 26) % (VIEW_W + 200)) - 100;
      const by = 90 + (i % 3) * 34 + Math.sin(t * 2 + i) * 5;
      const flap = Math.sin(t * 9 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 58 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * s, y + 6 * s, 38 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 40 * s, y + 6 * s, 42 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * s, y - 13 * s, 36 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawAurora(ctx, t) {
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 32) {
      const y = 60 + band * 34 + Math.sin(x * 0.006 + t * 0.7 + band * 1.4) * 26;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ["rgba(110,255,180,0.4)", "rgba(90,200,255,0.3)", "rgba(200,140,255,0.25)"][band];
    ctx.lineWidth = 22 - band * 5;
    ctx.stroke();
  }
}

function hill(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3);
  }
  ctx.lineTo(VIEW_W, WATER_Y);
  ctx.closePath(); ctx.fill();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 3 * s, y - 18 * s, 6 * s, 18 * s);
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s, top = y - (26 + i * 22) * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top + 26 * s); ctx.lineTo(x, top); ctx.lineTo(x + w / 2, top + 26 * s);
    ctx.closePath(); ctx.fill();
  }
}

function drawBackdrop(ctx, state, spot, t) {
  const night = state.hour > 19.4;
  const far = night ? "rgba(24,36,54,0.9)" : spot.land;
  ctx.globalAlpha = 0.55;
  hill(ctx, WATER_Y - 46, 120, far, state.spot * 1.7 + 1);
  ctx.globalAlpha = 0.85;
  hill(ctx, WATER_Y - 8, 66, far, state.spot * 2.9 + 4);
  ctx.globalAlpha = 1;

  if (spot.biome === "pond") {
    for (let i = 0; i < 7; i++) pine(ctx, 560 + i * 105, WATER_Y - 18 - (i % 3) * 16, 1.1, night ? "#1d2f28" : "#3d6e42");
    drawWillow(ctx, 96, DECK_Y, t, night);
  } else if (spot.biome === "river") {
    for (let i = 0; i < 10; i++) pine(ctx, 430 + i * 88, WATER_Y - 14 - (i % 4) * 20, 1.25, night ? "#16241f" : "#2e5c3e");
  } else if (spot.biome === "lagoon") {
    // Distant island + palm.
    ctx.fillStyle = night ? "#2a3a44" : "#e8d8a8";
    ctx.beginPath(); ctx.ellipse(920, WATER_Y - 6, 190, 26, 0, Math.PI, Math.PI * 2); ctx.fill();
    drawPalm(ctx, 884, WATER_Y - 22, 1.15, night);
    drawPalm(ctx, 968, WATER_Y - 18, 0.85, night);
  } else if (spot.biome === "mangrove") {
    for (let i = 0; i < 6; i++) drawMangroveTree(ctx, 620 + i * 118, WATER_Y - 6, 0.9 + (i % 3) * 0.22, night);
  } else if (spot.biome === "fjord") {
    drawIceberg(ctx, 760, WATER_Y, 150, 96, night);
    drawIceberg(ctx, 1060, WATER_Y, 210, 130, night);
    drawIceberg(ctx, 520, WATER_Y, 90, 56, night);
  } else if (spot.biome === "volcano") {
    ctx.fillStyle = night ? "#241a20" : "#4a3630";
    ctx.beginPath();
    ctx.moveTo(760, WATER_Y); ctx.lineTo(1010, 130); ctx.lineTo(1085, 130); ctx.lineTo(1280, WATER_Y);
    ctx.closePath(); ctx.fill();
    // Lava seams + smoke.
    ctx.strokeStyle = "#ff7a3d"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(1040, 140); ctx.quadraticCurveTo(1030, 250, 1075, 360); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1020, 145); ctx.quadraticCurveTo(970, 260, 930, 380); ctx.stroke();
    ctx.fillStyle = "rgba(90,80,90,0.55)";
    for (let i = 0; i < 5; i++) {
      const sy = 118 - ((t * 22 + i * 34) % 150);
      const sx = 1046 + Math.sin(t + i * 2) * 14 + (118 - sy) * 0.35;
      ctx.beginPath(); ctx.ellipse(sx, sy, 22 + (118 - sy) * 0.22, 13 + (118 - sy) * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawWillow(ctx, x, y, t, night) {
  ctx.strokeStyle = night ? "#2a2118" : "#5c4630";
  ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 120, x + 44, y - 196); ctx.stroke();
  ctx.strokeStyle = night ? "rgba(40,70,44,0.75)" : "rgba(92,150,74,0.72)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 15; i++) {
    const sx = x - 58 + i * 13;
    const sway = Math.sin(t * 1.3 + i * 0.8) * 7;
    ctx.beginPath();
    ctx.moveTo(sx + 44, y - 196 + Math.abs(i - 7) * 5);
    ctx.quadraticCurveTo(sx + 30 + sway, y - 120, sx + 16 + sway * 1.6, y - 34 - (i % 4) * 14);
    ctx.stroke();
  }
}

function drawPalm(ctx, x, y, s, night) {
  ctx.strokeStyle = night ? "#2a2118" : "#7a5a38";
  ctx.lineWidth = 9 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16 * s, y - 70 * s, x + 44 * s, y - 118 * s); ctx.stroke();
  ctx.strokeStyle = night ? "#1e4030" : "#3d9455";
  ctx.lineWidth = 6 * s;
  for (let i = 0; i < 7; i++) {
    const a = -0.25 - i * 0.42;
    ctx.beginPath();
    ctx.moveTo(x + 44 * s, y - 118 * s);
    ctx.quadraticCurveTo(x + 44 * s + Math.cos(a) * 52 * s, y - 118 * s + Math.sin(a) * 52 * s - 16 * s,
      x + 44 * s + Math.cos(a) * 86 * s, y - 118 * s + Math.sin(a) * 86 * s + 22 * s);
    ctx.stroke();
  }
}

function drawMangroveTree(ctx, x, y, s, night) {
  ctx.strokeStyle = night ? "#1c241c" : "#4a3a28";
  ctx.lineWidth = 6 * s; ctx.lineCap = "round";
  for (const dx of [-26, -9, 9, 26]) {
    ctx.beginPath(); ctx.moveTo(x, y - 58 * s); ctx.quadraticCurveTo(x + dx * 0.6 * s, y - 26 * s, x + dx * s, y + 8); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x, y - 58 * s); ctx.lineTo(x + 4 * s, y - 104 * s); ctx.stroke();
  ctx.fillStyle = night ? "#17301f" : "#2e6e3e";
  for (const [dx, dy, r] of [[0, -128, 46], [-38, -106, 32], [40, -108, 34]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.66 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawIceberg(ctx, x, y, w, h, night) {
  ctx.fillStyle = night ? "#7d9ab4" : "#eaf6fc";
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * 0.28, y - h * 0.72); ctx.lineTo(x - w * 0.05, y - h);
  ctx.lineTo(x + w * 0.24, y - h * 0.6); ctx.lineTo(x + w / 2, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = night ? "rgba(60,90,120,0.7)" : "rgba(150,200,230,0.65)";
  ctx.beginPath();
  ctx.moveTo(x - w * 0.05, y - h); ctx.lineTo(x + w * 0.24, y - h * 0.6); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.08, y);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, state, spot, t) {
  const night = state.hour > 19.4;
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(1, night ? "#08141f" : spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, VIEW_W, VIEW_H - WATER_Y);
  // Sun glitter path.
  if (!night) {
    const dayT = Math.min(1, Math.max(0, (state.hour - 6) / 14.5));
    const gx = lerp(180, 1120, dayT);
    ctx.fillStyle = "rgba(255,236,180,0.28)";
    for (let i = 0; i < 26; i++) {
      const gy = WATER_Y + 8 + i * 9.5;
      const gw = 26 + i * 5 + Math.sin(t * 3 + i * 2.4) * 16;
      ctx.fillRect(gx - gw / 2 + Math.sin(t * 2 + i) * 10, gy, gw, 3);
    }
  }
  // Surface wave line.
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= VIEW_W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.028 + t * 2.6) * 2.6 + Math.sin(x * 0.009 - t * 1.4) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Underwater light rays.
  if (!night) {
    ctx.fillStyle = "rgba(255,255,220,0.07)";
    for (let i = 0; i < 5; i++) {
      const rx = 420 + i * 190 + Math.sin(t * 0.6 + i) * 22;
      ctx.beginPath();
      ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + 52, WATER_Y); ctx.lineTo(rx + 150, VIEW_H); ctx.lineTo(rx + 40, VIEW_H);
      ctx.closePath(); ctx.fill();
    }
  }
  drawSeabed(ctx, state, spot, t);
}

function drawSeabed(ctx, state, spot, t) {
  ctx.fillStyle = spot.biome === "lagoon" ? "rgba(232,216,168,0.9)" : "rgba(24,44,40,0.85)";
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (let x = 0; x <= VIEW_W; x += 64) ctx.lineTo(x, VIEW_H - 26 - Math.abs(Math.sin(x * 0.006 + state.spot)) * 22);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath(); ctx.fill();

  if (spot.biome === "lagoon") {
    const corals = ["#f48aa8", "#f49a5c", "#c792ea", "#f46a6a", "#ffb84d"];
    for (let i = 0; i < 9; i++) {
      const cx = 430 + i * 96, cy = VIEW_H - 34 - (i % 3) * 12;
      ctx.strokeStyle = corals[i % corals.length]; ctx.lineWidth = 7; ctx.lineCap = "round";
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + b * 13, cy - 26, cx + b * 19, cy - 44 - Math.abs(b) * -6);
        ctx.stroke();
      }
    }
  } else if (spot.biome === "volcano") {
    for (let i = 0; i < 6; i++) {
      const vx = 470 + i * 140;
      ctx.fillStyle = "rgba(255,122,61,0.8)";
      ctx.beginPath(); ctx.ellipse(vx, VIEW_H - 30, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      for (let b = 0; b < 4; b++) {
        const by = VIEW_H - 44 - ((t * 46 + i * 37 + b * 53) % 190);
        ctx.beginPath(); ctx.arc(vx + Math.sin(t * 3 + b + i) * 8, by, 3 + b, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else {
    // Weeds and rocks for fresh/bay/fjord water.
    ctx.strokeStyle = spot.biome === "fjord" ? "rgba(90,150,170,0.8)" : "rgba(62,140,92,0.85)";
    ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const wx = 400 + i * 74;
      const sway = Math.sin(t * 1.6 + i * 1.3) * 9;
      ctx.beginPath(); ctx.moveTo(wx, VIEW_H - 30);
      ctx.quadraticCurveTo(wx + sway, VIEW_H - 78, wx + sway * 1.7, VIEW_H - 118 - (i % 3) * 18);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(70,86,90,0.9)";
    for (let i = 0; i < 7; i++) {
      const rx = 460 + i * 122;
      ctx.beginPath(); ctx.ellipse(rx, VIEW_H - 34, 34 + (i % 3) * 10, 17, 0, Math.PI, Math.PI * 2); ctx.fill();
    }
  }
  // Lily pads on the pond, ice sheets on the fjord.
  if (spot.biome === "pond") {
    for (const [lx, s] of [[520, 1], [640, 0.7], [1010, 0.9], [1140, 0.65]]) {
      ctx.fillStyle = "#4a9455";
      ctx.beginPath(); ctx.ellipse(lx, WATER_Y + 4 + Math.sin(t * 2 + lx) * 1.6, 34 * s, 9 * s, 0, 0.3, Math.PI * 2 - 0.3); ctx.fill();
      ctx.fillStyle = "#f4a8c4";
      ctx.beginPath(); ctx.arc(lx + 10 * s, WATER_Y - 2, 6 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (spot.biome === "fjord") {
    ctx.fillStyle = "rgba(234,246,252,0.92)";
    for (const [lx, w] of [[500, 150], [760, 110], [1120, 170]]) {
      ctx.beginPath(); ctx.ellipse(lx, WATER_Y + 3, w / 2, 11, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawUnderwaterLife(ctx, state, t) {
  for (const s of state.shadows) {
    drawFish(ctx, s.species, s.x, s.y, s.len, {
      flip: s.dir < 0, tailPhase: t * 7 + s.phase, silhouette: true, alpha: s.alpha ?? 0.34,
    });
    if (state.sonar && s.nearBobber) {
      ctx.font = "700 15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(8,30,40,0.72)";
      const label = `${s.species.name} ?`;
      const w = ctx.measureText(label).width + 18;
      roundRect(ctx, s.x - w / 2, s.y - 52, w, 24, 8); ctx.fill();
      ctx.fillStyle = "#bfeef8";
      ctx.fillText(label, s.x, s.y - 35);
    }
  }
  // Ambient bubbles.
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  for (let i = 0; i < 16; i++) {
    const bx = 380 + ((i * 149) % 850);
    const by = VIEW_H - 40 - ((t * 26 + i * 67) % 230);
    ctx.beginPath(); ctx.arc(bx + Math.sin(t * 2 + i) * 5, by, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

export function rodTip(state) {
  const handX = ANGLER_X + 34, handY = DECK_Y - 108;
  const angle = state.rodAngle;
  const bend = state.rodBend || 0;
  const len = 228;
  const tipX = handX + Math.cos(angle) * len + bend * 26;
  const tipY = handY + Math.sin(angle) * len + bend * 58;
  return { handX, handY, tipX, tipY, angle, bend };
}

function drawDockAndAngler(ctx, state, spot, t) {
  // Dock posts and planks.
  ctx.fillStyle = "#6e4f33";
  for (const px of [36, 150, 300]) ctx.fillRect(px, DECK_Y, 16, 190);
  ctx.fillStyle = "#8a6844";
  ctx.fillRect(0, DECK_Y, 348, 15);
  ctx.fillStyle = "#75563a";
  for (let x = 0; x < 348; x += 44) ctx.fillRect(x, DECK_Y, 3, 15);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(0, DECK_Y, 348, 4);
  // Creel bucket with caught fish tails.
  ctx.fillStyle = "#b84a3d";
  ctx.beginPath();
  ctx.moveTo(96, DECK_Y); ctx.lineTo(104, DECK_Y - 44); ctx.lineTo(152, DECK_Y - 44); ctx.lineTo(160, DECK_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a332a"; ctx.fillRect(102, DECK_Y - 50, 52, 9);
  const tails = Math.min(4, state.creel.length);
  for (let i = 0; i < tails; i++) {
    ctx.fillStyle = state.creel[i].species.colors[2];
    const tx = 112 + i * 12;
    ctx.beginPath();
    ctx.moveTo(tx, DECK_Y - 48); ctx.lineTo(tx - 7, DECK_Y - 72 - (i % 2) * 7); ctx.lineTo(tx + 8, DECK_Y - 70 - (i % 2) * 5);
    ctx.closePath(); ctx.fill();
  }
  // Lantern post (glows at night / when owned).
  const lampGlow = state.hour > 18.6 || state.lantern;
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(330, DECK_Y); ctx.lineTo(330, DECK_Y - 118); ctx.lineTo(356, DECK_Y - 118); ctx.stroke();
  if (lampGlow) {
    const halo = ctx.createRadialGradient(358, DECK_Y - 100, 4, 358, DECK_Y - 100, 95);
    halo.addColorStop(0, "rgba(255,196,92,0.75)"); halo.addColorStop(1, "rgba(255,196,92,0)");
    ctx.fillStyle = halo; ctx.fillRect(258, DECK_Y - 200, 200, 200);
  }
  ctx.fillStyle = lampGlow ? "#ffcf7d" : "#c9d4d8";
  roundRect(ctx, 347, DECK_Y - 116, 22, 30, 5); ctx.fill();
  ctx.strokeStyle = "#4a3826"; ctx.lineWidth = 3; ctx.stroke();

  drawAngler(ctx, state, t);
}

function drawAngler(ctx, state, t) {
  const x = ANGLER_X, feet = DECK_Y;
  const lean = state.phase === "reeling" ? -0.1 - (state.tension || 0) * 0.08
    : state.phase === "charging" ? -0.06 : 0.03;
  const bob = Math.sin(t * 2.1) * 1.6;
  ctx.save();
  ctx.translate(x, feet + bob * 0.3);
  ctx.rotate(lean);
  // Legs and boots.
  ctx.strokeStyle = "#3d4a63"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, -74); ctx.lineTo(-16, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -74); ctx.lineTo(22, -8); ctx.stroke();
  ctx.fillStyle = "#2e2118";
  roundRect(ctx, -30, -13, 30, 12, 5); ctx.fill();
  roundRect(ctx, 10, -13, 32, 12, 5); ctx.fill();
  // Jacket torso.
  const jacket = ctx.createLinearGradient(0, -160, 0, -70);
  jacket.addColorStop(0, "#e8763d"); jacket.addColorStop(1, "#c9542a");
  ctx.fillStyle = jacket;
  roundRect(ctx, -27, -162, 56, 96, 20); ctx.fill();
  ctx.fillStyle = "#f4b48a";
  ctx.fillRect(-4, -162, 9, 96);
  // Vest pockets.
  ctx.fillStyle = "rgba(90,44,20,0.55)";
  roundRect(ctx, -22, -112, 17, 20, 4); ctx.fill();
  roundRect(ctx, 8, -112, 17, 20, 4); ctx.fill();
  // Head, hat, scarf.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(4, -182, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2e2118";
  ctx.beginPath(); ctx.arc(15, -186, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#a86a44"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(13, -172, 8, 0.25, Math.PI * 0.62); ctx.stroke();
  ctx.fillStyle = "#f4c44a";
  ctx.beginPath(); ctx.ellipse(2, -200, 40, 10, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -202, 25, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2e8a7d";
  ctx.fillRect(-24, -208, 50, 8);
  ctx.strokeStyle = "#2e8a7d"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-16, -160); ctx.quadraticCurveTo(-34 - Math.sin(t * 3) * 4, -138, -30, -116); ctx.stroke();
  ctx.restore();

  // Arms + rod (drawn unrotated so the tip maths stays exact).
  const { handX, handY, tipX, tipY, bend } = rodTip(state);
  ctx.strokeStyle = "#c9542a"; ctx.lineWidth = 14; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 16, DECK_Y - 142 + bob * 0.3); ctx.lineTo(handX - 6, handY + 6); ctx.stroke();
  ctx.strokeStyle = "#a8441f"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(x + 8, DECK_Y - 128 + bob * 0.3); ctx.lineTo(handX - 26, handY + 22); ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(handX - 4, handY + 4, 9, 0, Math.PI * 2); ctx.fill();
  // Rod with bend curve and guides.
  const midX = (handX + tipX) / 2, midY = (handY + tipY) / 2 - 14 + bend * 30;
  ctx.strokeStyle = "#5c4030"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(handX - 44, handY + 30);
  ctx.quadraticCurveTo(handX, handY, midX, midY);
  ctx.quadraticCurveTo((midX + tipX) / 2, (midY + tipY) / 2, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#8a6844"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = "#c9d4d8";
  ctx.beginPath(); ctx.arc(handX - 14, handY + 20, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5c6a72"; ctx.lineWidth = 3; ctx.stroke();
  const spin = state.phase === "reeling" && state.reeling ? t * 22 : 0.6;
  ctx.beginPath();
  ctx.moveTo(handX - 14, handY + 20);
  ctx.lineTo(handX - 14 + Math.cos(spin) * 17, handY + 20 + Math.sin(spin) * 17);
  ctx.stroke();
  ctx.fillStyle = "#e8763d";
  ctx.beginPath(); ctx.arc(handX - 14 + Math.cos(spin) * 19, handY + 20 + Math.sin(spin) * 19, 5, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, state, t) {
  const { tipX, tipY } = rodTip(state);
  const target = state.lineTarget;
  if (!target) return;
  const tension = state.tension || 0;
  const sag = state.phase === "reeling" ? 6 + (1 - tension) * 26 : 34;
  ctx.strokeStyle = tension > 0.82 ? "rgba(255,110,90,0.95)" : "rgba(255,255,255,0.88)";
  ctx.lineWidth = state.phase === "reeling" ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo((tipX + target.x) / 2, Math.max(tipY, target.y) + sag, target.x, target.y);
  ctx.stroke();

  if (state.phase === "waiting" || state.phase === "bite" || state.phase === "casting") {
    // Bobber.
    const bobY = target.y + Math.sin(t * 3.2) * 2.4 - (state.phase === "bite" ? 7 : 0);
    ctx.fillStyle = "#e84a3d";
    ctx.beginPath(); ctx.arc(target.x, bobY, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(target.x, bobY, 10, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = "rgba(20,40,55,0.4)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(target.x, bobY, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffd94a";
    ctx.fillRect(target.x - 2, bobY - 22, 4, 13);
    // Ripples.
    for (let i = 0; i < 3; i++) {
      const rp = ((t * 0.55 + i / 3) % 1);
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - rp)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(target.x, WATER_Y + 5, 14 + rp * (state.phase === "bite" ? 74 : 44), 4 + rp * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (state.phase === "bite") {
      const pop = 1 + Math.sin(t * 18) * 0.12;
      ctx.save();
      ctx.translate(target.x, bobY - 66);
      ctx.scale(pop, pop);
      ctx.fillStyle = "#ffd94a";
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8a5a14"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#7d3a10";
      ctx.font = "900 40px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("!", 0, 2);
      ctx.restore();
    }
  }

  if (state.hooked && state.fishPos) {
    const fp = state.fishPos;
    drawFish(ctx, state.hooked.species, fp.x, fp.y, fp.len, {
      flip: fp.flip, bend: Math.sin(t * 11) * 0.5, tailPhase: t * 16,
      alpha: fp.y > WATER_Y + 26 ? 0.92 : 1,
    });
    // Hook glint at the mouth.
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(target.x, target.y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.life) * 0.65})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, WATER_Y + 5, r.r, r.r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = "rgba(200,225,245,0.5)"; ctx.lineWidth = 2; ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const rx = (i * 137 + t * 340) % (VIEW_W + 80) - 40;
    const ry = (i * 89 + t * 620) % VIEW_H;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 22);
  }
  ctx.stroke();
}
