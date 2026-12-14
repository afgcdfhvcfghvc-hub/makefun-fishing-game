// Interface panels: HUD with live counts, the day's ledger strip, cast and
// tension meters, title, shop, collection log, spot map, help, catch card
// and day summary. Buttons register hit-boxes into state.buttons each frame.

import { SPECIES, SPOTS, BAITS, RODS, UPGRADES, QUESTS, WEATHERS, RARITY, CONTENT_COUNTS, timeLabel } from "./data.js";
import { drawFish } from "./fish-art.js";
import { roundRect, VIEW_W, VIEW_H, WATER_Y, rodTip } from "./scene.js";

export const INK = "#f4ecd8";
export const GOLD = "#ffb84d";
export const PANEL = "rgba(10,34,44,0.9)";
export const PANEL_LINE = "rgba(255,205,130,0.55)";

export function panelBox(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 2; ctx.stroke();
}

export function text(ctx, str, x, y, size = 18, color = INK, align = "left", weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function button(ctx, state, x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  const disabled = !!opts.disabled;
  ctx.fillStyle = disabled ? "rgba(70,84,90,0.75)" : opts.primary ? (hover ? "#ffc46a" : GOLD) : (hover ? "rgba(46,110,124,0.95)" : "rgba(24,66,80,0.92)");
  roundRect(ctx, x, y, w, h, Math.min(12, h / 2.6)); ctx.fill();
  ctx.strokeStyle = disabled ? "rgba(255,255,255,0.18)" : "rgba(255,225,170,0.8)";
  ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + (opts.size || 17) * 0.36, opts.size || 17,
    disabled ? "#9fb2b8" : opts.primary ? "#4a2c08" : INK, "center", 800);
  if (!disabled) state.buttons.push({ x, y, w, h, action });
  return hover;
}

export function creelWorth(state) {
  return state.creel.reduce((sum, c) => sum + c.value, 0);
}
export function clockText(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
export function stars(rarity) { return "★".repeat(RARITY[rarity].stars) + "☆".repeat(5 - RARITY[rarity].stars); }

// ---------------- HUD ----------------
export function drawHud(ctx, state, t) {
  panelBox(ctx, 14, 12, 1252, 58, 14);
  text(ctx, "TIDELEDGER", 30, 50, 25, GOLD, "left", 900);
  text(ctx, `${CONTENT_COUNTS.species} fish · ${CONTENT_COUNTS.spots} spots · ${CONTENT_COUNTS.baits} baits · ${CONTENT_COUNTS.quests} quests`,
    192, 49, 15.5, "#cfe3e0", "left", 700);
  const chips = [
    [`Day ${state.day}`, `${clockText(state.hour)} ${timeLabel(state.hour).replace("Golden Hour", "Golden Hr")}`],
    [`${state.coins} coins`, WEATHERS[state.weather].name],
    [`Creel ${state.creel.length}/${state.creelCap}`, `worth ${creelWorth(state)}c`],
    [`Caught today ${state.caughtToday}`, `species ${state.discovered.size}/${CONTENT_COUNTS.species}`],
    [`Level ${state.level}`, `XP ${state.xp}/${state.xpNext}`],
  ];
  const chipX = [548, 664, 786, 908, 1062];
  chips.forEach(([top, sub], i) => {
    text(ctx, top, chipX[i], 38, 17.5, INK, "left", 850);
    text(ctx, sub, chipX[i], 60, 13.5, "#a9c8c4", "left", 650);
  });
  drawQuestChip(ctx, state);
  drawLedgerStrip(ctx, state);
  drawBottomBar(ctx, state, t);
  drawMeters(ctx, state, t);
  drawToasts(ctx, state);
}

function drawQuestChip(ctx, state) {
  const quest = QUESTS.find((q, i) => !state.questsDone.has(i));
  if (!quest) return;
  panelBox(ctx, 14, 80, 352, 54, 12);
  text(ctx, `QUEST · ${quest.name}`, 30, 104, 15, GOLD, "left", 850);
  text(ctx, `${quest.goal}  →  ${quest.reward}c`, 30, 126, 15, INK, "left", 650);
}

// The day's ledger: counted catches and what the day is worth, always visible.
function drawLedgerStrip(ctx, state) {
  const x = 1006, y = 80, w = 260;
  const rows = state.logToday.slice(-5).reverse();
  const h = 124 + rows.length * 36;
  panelBox(ctx, x, y, w, h, 14);
  text(ctx, "TODAY'S LEDGER", x + 16, y + 30, 17, GOLD, "left", 900);
  text(ctx, `${state.caughtToday} caught`, x + w - 16, y + 30, 15, "#cfe3e0", "right", 750);
  if (rows.length === 0) {
    text(ctx, "No fish yet — cast a line!", x + 16, y + 62, 15, "#a9c8c4", "left", 600);
  }
  rows.forEach((c, i) => {
    const ry = y + 60 + i * 36;
    drawFish(ctx, c.species, x + 34, ry - 4, 46, {});
    text(ctx, c.species.name, x + 66, ry, 15.5, INK, "left", 750);
    text(ctx, `${c.weight.toFixed(1)} kg${c.released ? " · released" : ""}`, x + 66, ry + 17, 13, "#a9c8c4", "left", 600);
    text(ctx, `${c.value}c`, x + w - 16, ry + 6, 16, GOLD, "right", 850);
  });
  const totalY = y + h - 40;
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 16, totalY - 18); ctx.lineTo(x + w - 16, totalY - 18); ctx.stroke();
  text(ctx, "Creel worth", x + 16, totalY + 8, 16, "#cfe3e0", "left", 700);
  text(ctx, `${creelWorth(state)}c`, x + w - 16, totalY + 8, 20, GOLD, "right", 900);
  text(ctx, `Earned today ${state.dayEarn}c`, x + 16, totalY + 30, 14, "#a9c8c4", "left", 650);
}

function drawBottomBar(ctx, state, t) {
  panelBox(ctx, 14, VIEW_H - 66, 1252, 54, 14);
  const bait = BAITS[state.baitIndex];
  button(ctx, state, 28, VIEW_H - 58, 38, 38, "◀", "baitPrev", { size: 16 });
  text(ctx, `${bait.name} ×${state.baitCounts[state.baitIndex]}`, 78, VIEW_H - 33, 18, INK, "left", 800);
  button(ctx, state, 268, VIEW_H - 58, 38, 38, "▶", "baitNext", { size: 16 });
  text(ctx, SPOTS[state.spot].name, 320, VIEW_H - 40, 16.5, GOLD, "left", 800);
  text(ctx, RODS[state.rodIndex].name, 320, VIEW_H - 20, 13.5, "#a9c8c4", "left", 650);

  const hints = {
    idle: "Hold SPACE to charge cast · A/D aim",
    charging: "Release to cast — farther is deeper!",
    casting: "…",
    waiting: "Watch the bobber — strike on the plunge!",
    bite: "NOW! Press SPACE to set the hook!",
    reeling: "Hold to reel · ease off in red · avoid slack",
    catchCard: "Enter to keep · R to release",
  };
  const hint = hints[state.phase] || "";
  const pulse = state.phase === "bite" ? 1 + Math.sin(t * 16) * 0.06 : 1;
  ctx.save();
  ctx.translate(472, VIEW_H - 38); ctx.scale(pulse, pulse);
  text(ctx, hint, 0, 6, 16, state.phase === "bite" ? "#ffd94a" : INK, "left", 800);
  ctx.restore();

  const tabs = [["Shop [B]", "shop"], ["Log [L]", "log"], ["Spots [M]", "spots"], ["Help [H]", "help"],
    [state.muted ? "Sound off" : "Sound on", "mute"]];
  let bx = 838;
  for (const [label, action] of tabs) {
    const w = action === "mute" ? 96 : 78;
    button(ctx, state, bx, VIEW_H - 58, w, 38, label, action, { size: 15 });
    bx += w + 8;
  }
}

function drawMeters(ctx, state, t) {
  if (state.phase === "charging") {
    // Aim trajectory dots + power bar.
    const { tipX, tipY } = rodTip(state);
    const power = state.castPower;
    const vx = Math.cos(state.aim) * (6 + power * 11) * RODS[state.rodIndex].cast;
    const vy = Math.sin(state.aim) * (6 + power * 11) * RODS[state.rodIndex].cast;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    let px = tipX, py = tipY, pvx = vx, pvy = vy;
    for (let i = 0; i < 26; i++) {
      pvy += 0.34; px += pvx; py += pvy;
      if (py > WATER_Y) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill(); }
    }
    panelBox(ctx, 380, 560, 520, 52, 12);
    text(ctx, "CAST POWER", 404, 594, 17, GOLD, "left", 900);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(ctx, 540, 574, 330, 22, 9); ctx.fill();
    const grad = ctx.createLinearGradient(540, 0, 870, 0);
    grad.addColorStop(0, "#7fd08a"); grad.addColorStop(0.7, "#ffd94a"); grad.addColorStop(1, "#ff7a5c");
    ctx.fillStyle = grad;
    roundRect(ctx, 540, 574, 330 * power, 22, 9); ctx.fill();
  }

  if (state.phase === "reeling" && state.hooked) {
    const x = 330, y = 528, w = 620;
    panelBox(ctx, x, y, w, 104, 14);
    const sp = state.hooked.species;
    text(ctx, `${sp.name} on the line!`, x + 20, y + 32, 21, INK, "left", 900);
    text(ctx, `${stars(sp.rarity)} ${RARITY[sp.rarity].name} · ~${state.hooked.weight.toFixed(1)} kg`,
      x + w - 20, y + 32, 16, RARITY[sp.rarity].color, "right", 800);
    // Tension bar with slack / safe / danger zones.
    const bx = x + 20, bw = w - 40, by = y + 46;
    ctx.fillStyle = "#5c6a72"; roundRect(ctx, bx, by, bw * 0.16, 20, 7); ctx.fill();
    ctx.fillStyle = "#4a9455"; ctx.fillRect(bx + bw * 0.16, by, bw * 0.62, 20);
    ctx.fillStyle = "#c94a3d"; ctx.fillRect(bx + bw * 0.78, by, bw * 0.22, 20);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    text(ctx, "SLACK", bx + bw * 0.08, by + 15, 12, "#e8f0f0", "center", 850);
    text(ctx, "SAFE — HOLD TO REEL", bx + bw * 0.44, by + 15, 13, "#eaffea", "center", 850);
    text(ctx, "SNAP!", bx + bw * 0.89, by + 15, 12, "#ffe8e0", "center", 850);
    const tx = bx + bw * Math.min(1, state.tension);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(tx, by - 9); ctx.lineTo(tx - 9, by - 22); ctx.lineTo(tx + 9, by - 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(tx - 1.6, by, 3.2, 20);
    // Distance-to-dock bar.
    const dy = y + 78;
    text(ctx, "Fish distance", bx, dy + 13, 14, "#cfe3e0", "left", 700);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(ctx, bx + 118, dy, bw - 118, 14, 6); ctx.fill();
    ctx.fillStyle = "#57b7e8";
    roundRect(ctx, bx + 118, dy, (bw - 118) * (state.fishDistance / state.fishMaxDistance), 14, 6); ctx.fill();
    const run = state.fishRun;
    if (Math.abs(run) > 0.35) {
      text(ctx, run > 0 ? "▶▶ IT RUNS — EASE OFF!" : "◀◀ IT CHARGES — REEL!",
        x + w / 2, y - 14, 19, run > 0 ? "#ff9a7a" : "#a8e8a0", "center", 900);
    }
  }
}

function drawToasts(ctx, state) {
  state.toasts.forEach((toast, i) => {
    const alpha = Math.min(1, toast.life);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.font = "800 18px system-ui, sans-serif";
    const w = ctx.measureText(toast.text).width + 44;
    panelBox(ctx, VIEW_W / 2 - w / 2, 148 + i * 48, w, 40, 12);
    text(ctx, toast.text, VIEW_W / 2, 175 + i * 48, 18, toast.color || INK, "center", 800);
    ctx.restore();
  });
}

// ---------------- Title ----------------
export function drawTitle(ctx, state, t) {
  ctx.fillStyle = "rgba(6,26,36,0.42)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 290, 92, 700, 470, 24);
  text(ctx, "TIDELEDGER", VIEW_W / 2, 190, 76, GOLD, "center", 900);
  text(ctx, "Read the water. Land the fish. Balance the day's ledger.",
    VIEW_W / 2, 232, 23, INK, "center", 750);
  const chips = [
    `${CONTENT_COUNTS.species} fish species`, `${CONTENT_COUNTS.spots} fishing spots`,
    `${CONTENT_COUNTS.baits} baits`, `${CONTENT_COUNTS.rods} rods`,
    `${CONTENT_COUNTS.upgrades} upgrades`, `${CONTENT_COUNTS.quests} quests`,
  ];
  chips.forEach((chip, i) => {
    const cx = 360 + (i % 3) * 196, cy = 262 + Math.floor(i / 3) * 52;
    ctx.fillStyle = "rgba(46,110,124,0.85)";
    roundRect(ctx, cx, cy, 182, 40, 12); ctx.fill();
    ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, chip, cx + 91, cy + 27, 17, INK, "center", 800);
  });
  text(ctx, "Cast with SPACE or mouse · hook the plunge · play the tension, not the mash.",
    VIEW_W / 2, 398, 18, "#cfe3e0", "center", 650);
  text(ctx, "Sell the creel, upgrade the rod, chase legends from pond to volcanic deep.",
    VIEW_W / 2, 426, 18, "#cfe3e0", "center", 650);
  button(ctx, state, VIEW_W / 2 - 150, 452, 300, 62, "▶  START FISHING", "start", { primary: true, size: 24 });
  text(ctx, "B shop · L log · M spots · H help · Q/E bait · N sound",
    VIEW_W / 2, 544, 15, "#a9c8c4", "center", 600);
  // Spot strip.
  SPOTS.forEach((spot, i) => {
    const sx = 196 + i * 152;
    const grad = ctx.createLinearGradient(0, 592, 0, 676);
    grad.addColorStop(0, spot.sky[0]); grad.addColorStop(0.55, spot.water[0]); grad.addColorStop(1, spot.water[1]);
    ctx.fillStyle = grad;
    roundRect(ctx, sx, 592, 140, 84, 12); ctx.fill();
    ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, spot.name, sx + 70, 660, 15.5, "#ffffff", "center", 850);
    const rep = SPECIES.find((s) => s.spot === i && s.rarity >= 3) || SPECIES.find((s) => s.spot === i);
    drawFish(ctx, rep, sx + 70, 626, 84, { tailPhase: t * 6 + i });
  });
}

// ---------------- Shop ----------------
export function drawShop(ctx, state, t) {
  dim(ctx);
  panelBox(ctx, 110, 84, 1060, 560, 20);
  text(ctx, "DOCK SHOP", 146, 140, 36, GOLD, "left", 900);
  text(ctx, "What the day was worth — sell the creel, gear up, go back out.",
    146, 170, 17, "#cfe3e0", "left", 650);
  text(ctx, `${state.coins} coins`, 1134, 140, 30, GOLD, "right", 900);
  button(ctx, state, 1086, 152, 48, 40, "✕", "closePanel", { size: 18 });

  // Sell box.
  ctx.fillStyle = "rgba(46,110,124,0.55)";
  roundRect(ctx, 146, 188, 470, 92, 14); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, `Creel: ${state.creel.length} fish`, 168, 224, 20, INK, "left", 850);
  text(ctx, `Worth ${creelWorth(state)}c · earned ${state.dayEarn}c today`, 168, 250, 15.5, "#cfe3e0", "left", 650);
  state.creel.slice(0, 5).forEach((c, i) => drawFish(ctx, c.species, 452 + i * 34, 216, 44, { tailPhase: t * 6 + i }));
  button(ctx, state, 400, 238, 196, 34, `SELL ALL · ${creelWorth(state)}c`, "sellAll",
    { primary: true, size: 16, disabled: state.creel.length === 0 });

  const tabs = [["Baits", "tabBaits"], ["Rods", "tabRods"], ["Upgrades", "tabUpgrades"]];
  tabs.forEach(([label, action], i) => {
    const active = state.shopTab === i;
    button(ctx, state, 646 + i * 164, 188, 152, 44, label, action,
      { primary: active, size: 18 });
  });
  text(ctx, `Level ${state.level} · ${state.totalCaught} fish landed all-time`,
    646, 262, 16, "#a9c8c4", "left", 650);

  if (state.shopTab === 0) drawBaitGrid(ctx, state);
  else if (state.shopTab === 1) drawRodGrid(ctx, state);
  else drawUpgradeGrid(ctx, state);
}

function shopCard(ctx, x, y, w, h, title, sub, desc, footer) {
  ctx.fillStyle = "rgba(18,52,66,0.92)";
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,205,130,0.35)"; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, title, x + 16, y + 32, 19, INK, "left", 850);
  if (sub) text(ctx, sub, x + w - 16, y + 32, 15, GOLD, "right", 800);
  wrapText(ctx, desc, x + 16, y + 58, w - 32, 15, "#b9d4d0", 20);
  if (footer) text(ctx, footer, x + 16, y + h - 52, 14.5, "#a9c8c4", "left", 650);
}

function wrapText(ctx, str, x, y, maxW, size, color, lineH) {
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  ctx.textAlign = "left";
  const words = str.split(" ");
  let line = "", ly = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillStyle = color; ctx.fillText(line, x, ly);
      line = word; ly += lineH;
    } else line = test;
  }
  if (line) { ctx.fillStyle = color; ctx.fillText(line, x, ly); }
}

function drawBaitGrid(ctx, state) {
  BAITS.forEach((bait, i) => {
    const x = 146 + (i % 4) * 248, y = 300 + Math.floor(i / 4) * 164;
    shopCard(ctx, x, y, 234, 150, bait.name, `×${state.baitCounts[i]}`,
      bait.desc, `Rare pull ${Math.round(bait.rare * 100)}% · bite ×${bait.bite.toFixed(2)}`);
    button(ctx, state, x + 16, y + 104, 202, 36, `Buy 1 · ${bait.price}c`, `buyBait:${i}`,
      { size: 16, disabled: state.coins < bait.price });
  });
}

function drawRodGrid(ctx, state) {
  RODS.forEach((rod, i) => {
    const x = 146 + (i % 3) * 332, y = 300 + Math.floor(i / 3) * 164;
    const owned = i <= state.rodIndex;
    shopCard(ctx, x, y, 318, 150, rod.name, owned ? (i === state.rodIndex ? "EQUIPPED" : "OWNED") : "",
      rod.desc, `Power ×${rod.power} · control ×${rod.control} · cast ×${rod.cast}`);
    button(ctx, state, x + 16, y + 104, 286, 36,
      owned ? (i === state.rodIndex ? "In your hands" : "Equip") : `Buy · ${rod.price}c`,
      `buyRod:${i}`, { size: 16, primary: !owned, disabled: i === state.rodIndex || (!owned && state.coins < rod.price) });
  });
}

function drawUpgradeGrid(ctx, state) {
  UPGRADES.forEach((up, i) => {
    const x = 146 + (i % 3) * 332, y = 300 + Math.floor(i / 3) * 164;
    const lvl = state.upgrades[i];
    shopCard(ctx, x, y, 318, 150, up.name, `Lv ${lvl}/${up.max}`, up.desc,
      lvl >= up.max ? "Fully upgraded." : `Next level ${up.price * (lvl + 1)} coins.`);
    button(ctx, state, x + 16, y + 104, 286, 36,
      lvl >= up.max ? "MAXED" : `Upgrade · ${up.price * (lvl + 1)}c`, `buyUpgrade:${i}`,
      { size: 16, primary: lvl < up.max, disabled: lvl >= up.max || state.coins < up.price * (lvl + 1) });
  });
}

// ---------------- Log ----------------
export function drawLog(ctx, state, t) {
  dim(ctx);
  panelBox(ctx, 80, 78, 1120, 572, 20);
  text(ctx, "CATCH LOG & COLLECTION", 116, 134, 34, GOLD, "left", 900);
  text(ctx, `${state.discovered.size} of ${CONTENT_COUNTS.species} species discovered · ${state.totalCaught} fish landed all-time`,
    116, 164, 17, "#cfe3e0", "left", 650);
  button(ctx, state, 1116, 104, 48, 40, "✕", "closePanel", { size: 18 });

  // Collection grid: 8 columns x 6 rows, grouped by spot.
  SPECIES.forEach((sp, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    const x = 116 + col * 92, y = 188 + row * 72;
    const found = state.discovered.has(i);
    ctx.fillStyle = found ? "rgba(24,66,80,0.9)" : "rgba(16,34,44,0.85)";
    roundRect(ctx, x, y, 84, 64, 10); ctx.fill();
    ctx.strokeStyle = found ? RARITY[sp.rarity].color : "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1.6; ctx.stroke();
    drawFish(ctx, sp, x + 42, y + 26, 62, { silhouette: !found, alpha: found ? 1 : 0.8, tailPhase: t * 5 + i });
    text(ctx, found ? sp.name : "???", x + 42, y + 56, sp.name.length > 13 ? 10 : 11.5, found ? INK : "#72868e", "center", 750);
  });
  SPOTS.forEach((spot, i) => {
    text(ctx, `${spot.name}: ${SPECIES.filter((s, j) => s.spot === i && state.discovered.has(j)).length}/8`,
      116 + (i % 3) * 250, 626 + Math.floor(i / 3) * 22, 14.5, "#a9c8c4", "left", 700);
  });

  // Today's ledger, full.
  const x = 880, y = 188;
  ctx.fillStyle = "rgba(18,52,66,0.92)";
  roundRect(ctx, x, y, 284, 392, 14); ctx.fill();
  ctx.strokeStyle = PANEL_LINE; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, `TODAY · DAY ${state.day}`, x + 18, y + 34, 18, GOLD, "left", 900);
  const rows = state.logToday.slice(-8).reverse();
  if (rows.length === 0) text(ctx, "Nothing caught yet today.", x + 18, y + 72, 15, "#a9c8c4", "left", 600);
  rows.forEach((c, i) => {
    const ry = y + 66 + i * 32;
    drawFish(ctx, c.species, x + 36, ry - 6, 48, {});
    text(ctx, c.species.name, x + 70, ry, 15, INK, "left", 750);
    text(ctx, `${c.weight.toFixed(1)}kg`, x + 70, ry + 16, 13, "#a9c8c4", "left", 600);
    text(ctx, `${c.value}c`, x + 266, ry + 4, 16, GOLD, "right", 850);
  });
  const fy = y + 392 - 58;
  ctx.strokeStyle = PANEL_LINE;
  ctx.beginPath(); ctx.moveTo(x + 18, fy - 14); ctx.lineTo(x + 266, fy - 14); ctx.stroke();
  text(ctx, `${state.caughtToday} caught · creel ${creelWorth(state)}c`, x + 18, fy + 12, 15.5, INK, "left", 800);
  text(ctx, `Earned today ${state.dayEarn} coins`, x + 18, fy + 36, 15.5, GOLD, "left", 850);
}

// ---------------- Spots ----------------
export function drawSpots(ctx, state, t) {
  dim(ctx);
  panelBox(ctx, 80, 78, 1120, 572, 20);
  text(ctx, "FISHING SPOTS", 116, 134, 36, GOLD, "left", 900);
  text(ctx, "Six waters, six moods. Deeper spots hide richer, harder fish.",
    116, 164, 17, "#cfe3e0", "left", 650);
  button(ctx, state, 1116, 104, 48, 40, "✕", "closePanel", { size: 18 });
  SPOTS.forEach((spot, i) => {
    const x = 116 + (i % 3) * 364, y = 192 + Math.floor(i / 3) * 222;
    const locked = state.level < spot.unlock;
    const current = state.spot === i;
    ctx.fillStyle = "rgba(18,52,66,0.92)";
    roundRect(ctx, x, y, 348, 204, 16); ctx.fill();
    ctx.strokeStyle = current ? GOLD : "rgba(255,205,130,0.35)";
    ctx.lineWidth = current ? 3 : 1.6; ctx.stroke();
    const grad = ctx.createLinearGradient(0, y + 12, 0, y + 104);
    grad.addColorStop(0, spot.sky[0]); grad.addColorStop(0.55, spot.water[0]); grad.addColorStop(1, spot.water[1]);
    ctx.fillStyle = grad;
    roundRect(ctx, x + 12, y + 12, 324, 92, 10); ctx.fill();
    const residents = SPECIES.filter((s) => s.spot === i);
    residents.slice(4, 8).forEach((sp, j) => {
      drawFish(ctx, sp, x + 58 + j * 80, y + 60 + (j % 2) * 18, 66, { tailPhase: t * 6 + j * 2 });
    });
    text(ctx, spot.name, x + 16, y + 136, 22, INK, "left", 900);
    text(ctx, `${spot.depth} · ${spot.best.toLowerCase()}`, x + 332, y + 136, 14.5, "#a9c8c4", "right", 700);
    wrapText(ctx, spot.desc, x + 16, y + 160, 316, 15, "#b9d4d0", 19);
    const found = residents.filter((s) => state.discovered.has(SPECIES.indexOf(s))).length;
    button(ctx, state, x + 16, y + 204 - 42, 316, 34,
      current ? "YOU ARE HERE" : locked ? `Unlocks at level ${spot.unlock}` : `Travel · ${spot.fee}c  (${found}/8 species found)`,
      `travel:${i}`, { size: 15.5, primary: !current && !locked, disabled: current || locked || state.coins < spot.fee });
  });
}

// ---------------- Catch card / day summary / help ----------------
export function drawCatchCard(ctx, state, t) {
  const c = state.lastCatch;
  if (!c) return;
  const sp = c.species;
  ctx.fillStyle = "rgba(6,26,36,0.45)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 390, 118, 500, 452, 22);
  text(ctx, c.isNew ? "NEW SPECIES!" : "CAUGHT!", VIEW_W / 2, 176, 30, c.isNew ? "#7fd08a" : GOLD, "center", 900);
  // Water disc behind the fish.
  const grad = ctx.createRadialGradient(VIEW_W / 2, 272, 20, VIEW_W / 2, 272, 150);
  grad.addColorStop(0, "rgba(87,183,232,0.5)"); grad.addColorStop(1, "rgba(87,183,232,0)");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(VIEW_W / 2, 272, 150, 0, Math.PI * 2); ctx.fill();
  drawFish(ctx, sp, VIEW_W / 2, 272, 330, { tailPhase: t * 8, bend: Math.sin(t * 6) * 0.25 });
  text(ctx, sp.name, VIEW_W / 2, 392, 40, INK, "center", 900);
  text(ctx, `${stars(sp.rarity)}  ${RARITY[sp.rarity].name}`, VIEW_W / 2, 424, 20, RARITY[sp.rarity].color, "center", 850);
  text(ctx, sp.blurb, VIEW_W / 2, 452, 16.5, "#cfe3e0", "center", 600);
  const stats = [
    [`${c.weight.toFixed(2)} kg`, "weight"],
    [`${c.value} coins`, "value"],
    [`#${state.caughtToday} today`, "counted"],
    [`${state.discovered.size}/${CONTENT_COUNTS.species}`, "species"],
  ];
  stats.forEach(([big, small], i) => {
    const sx = 448 + i * 112;
    text(ctx, big, sx, 492, 19, GOLD, "center", 900);
    text(ctx, small, sx, 514, 13.5, "#a9c8c4", "center", 650);
  });
  button(ctx, state, 448, 528 - 8, 176, 40, "KEEP  [Enter]", "keepCatch", { primary: true, size: 17 });
  button(ctx, state, 656, 528 - 8, 176, 40, "RELEASE  [R]", "releaseCatch", { size: 17 });
}

export function drawDaySummary(ctx, state) {
  dim(ctx);
  panelBox(ctx, 390, 130, 500, 440, 22);
  text(ctx, `DAY ${state.day} — LEDGER CLOSED`, VIEW_W / 2, 196, 30, GOLD, "center", 900);
  const best = state.logToday.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  const lines = [
    ["Fish caught", `${state.caughtToday}`],
    ["Coins earned", `${state.dayEarn}c`],
    ["Still in creel", `${state.creel.length} fish · ${creelWorth(state)}c`],
    ["Best catch", best ? `${best.species.name} · ${best.weight.toFixed(1)}kg · ${best.value}c` : "—"],
    ["Species discovered", `${state.discovered.size} / ${CONTENT_COUNTS.species}`],
    ["Quests complete", `${state.questsDone.size} / ${CONTENT_COUNTS.quests}`],
    ["Level", `${state.level}`],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, 448, 252 + i * 40, 18, "#cfe3e0", "left", 650);
    text(ctx, v, 832, 252 + i * 40, 18, INK, "right", 850);
  });
  button(ctx, state, VIEW_W / 2 - 140, 512, 280, 48, `START DAY ${state.day + 1}  [Enter]`, "nextDay",
    { primary: true, size: 19 });
}

export function drawHelp(ctx, state) {
  dim(ctx);
  panelBox(ctx, 330, 96, 620, 528, 20);
  text(ctx, "HOW TO FISH", VIEW_W / 2, 156, 34, GOLD, "center", 900);
  const rows = [
    ["Hold SPACE / mouse", "Charge the cast (A / D or mouse aims)"],
    ["Release", "Throw — farther casts reach deeper fish"],
    ["Bobber plunges + !", "Press SPACE fast to set the hook"],
    ["Hold to reel", "Keep tension in the green safe zone"],
    ["Fish runs (▶▶)", "Ease off or the line snaps in the red"],
    ["Fish charges (◀◀)", "Reel hard — slack line lets it escape"],
    ["Q / E", "Change bait (rare bait, rare fish)"],
    ["B · L · M · H", "Shop · Log · Spots · Help"],
    ["Sell at the shop", "Turn the creel into rods and travel"],
    ["Clock runs 06:00–21:00", "Dawn, dusk and night change the bite"],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 386, 204 + i * 40, 17.5, GOLD, "left", 850);
    text(ctx, v, 640, 204 + i * 40, 17, INK, "left", 600);
  });
  button(ctx, state, VIEW_W / 2 - 110, 556, 220, 44, "BACK TO THE WATER", "closePanel", { primary: true, size: 16 });
}

function dim(ctx) {
  ctx.fillStyle = "rgba(6,26,36,0.55)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
