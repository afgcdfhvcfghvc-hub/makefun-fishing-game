// Tideledger — read the water, land the fish, balance the day's ledger.
// Content, counted from data.js at runtime: 48 fish species, 6 fishing spots,
// 8 baits, 6 rods, 6 upgrades, 12 quests, 4 weathers, dawn-to-night clock.
// Loop: aim and charge a cast, watch the bobber, hook the plunge, then play
// the tension meter against a running fish; sell the creel at the dock shop,
// fill the collection log, travel spot to spot, and close the day's ledger.

import { SPECIES, SPOTS, BAITS, RODS, UPGRADES, QUESTS, WEATHERS, RARITY, timeBand } from "./data.js";
import { SoundBank } from "./audio.js";
import { drawScene, rodTip, VIEW_W, VIEW_H, WATER_Y } from "./scene.js";
import {
  drawHud, drawTitle, drawShop, drawLog, drawSpots, drawCatchCard,
  drawDaySummary, drawHelp, creelWorth,
} from "./panels.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const sound = new SoundBank();
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

// Deterministic RNG so staged screenshots and playtests are reproducible.
let rngState = (parseInt(params.get("seed") || "7", 10) >>> 0) || 7;
function rng() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rand = (a, b) => a + rng() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createGameState() {
  return {
    phase: "title", panel: "none", shopTab: 0,
    day: 1, hour: 7.2, weather: 0, spot: 0,
    coins: 60, level: 1, xp: 0, xpNext: 70, totalCaught: 0,
    creel: [], creelCap: 8, logToday: [], caughtToday: 0, dayEarn: 0,
    discovered: new Set(), questsDone: new Set(),
    baitIndex: 0, baitCounts: [14, 5, 3, 0, 0, 0, 0, 0], rodIndex: 0,
    upgrades: [0, 0, 0, 0, 0, 0], lantern: false, sonar: false, muted: false,
    aim: -0.72, castPower: 0, rodAngle: -0.62, rodBend: 0,
    bobber: null, lineTarget: null, biteTimer: 0, nibbleTimer: 0, hookWindow: 0,
    hooked: null, fishPos: null, tension: 0, fishDistance: 0, fishMaxDistance: 1,
    fishRun: 0, runTimer: 0, slackTimer: 0, reeling: false, castDistance: 0,
    pendingSpecies: null, lastCatch: null,
    shadows: [], particles: [], ripples: [], toasts: [], buttons: [],
    mouse: { x: -99, y: -99 }, keys: new Set(), time: 0,
  };
}
const state = createGameState();

function toast(text, color) {
  state.toasts.push({ text, color, life: 3.2 });
  if (state.toasts.length > 3) state.toasts.shift();
}
function splash(x, y, n = 22, color = "#eaf6fb", spread = 3.4) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: rand(-spread, spread), vy: rand(-6.4, -1.6),
      r: rand(1.6, 4.2), life: rand(0.5, 1), color,
    });
  }
  state.ripples.push({ x, r: 12, life: 1 });
}
function applyUpgrades() {
  state.creelCap = 8 + state.upgrades[0] * 4;
  state.lantern = state.upgrades[4] > 0;
  state.sonar = state.upgrades[5] > 0;
}
function gainXp(amount) {
  state.xp += amount;
  while (state.xp >= state.xpNext) {
    state.xp -= state.xpNext;
    state.level++;
    state.xpNext = 70 + state.level * 45;
    state.coins += 40 + state.level * 10;
    toast(`LEVEL ${state.level}! New waters may be open.`, "#ffd94a");
    sound.questDone();
  }
}

// Weighted species pick: spot pool, rarity, bait preference, time of day,
// cast depth (farther = bigger), weather and luck all move the odds.
export function pickSpeciesForCast(distance01) {
  const band = timeBand(state.hour);
  const bait = BAITS[state.baitIndex];
  const pool = SPECIES.map((sp, i) => ({ sp, i })).filter(({ sp }) => sp.spot === state.spot);
  let total = 0;
  const weights = pool.map(({ sp }) => {
    let w = [100, 46, 20, 7, 2.2][sp.rarity];
    if (sp.bait === state.baitIndex) w *= 2.6;
    if (sp.time === band) w *= 2.1;
    else if (sp.time !== "any") w *= 0.45;
    w *= 1 + sp.rarity * (bait.rare + WEATHERS[state.weather].rare + state.upgrades[3] * 0.12);
    w *= 0.55 + distance01 * (0.5 + sp.rarity * 0.35 + sp.fight * 0.4);
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}
function rollWeight(sp) {
  const t = Math.pow(rng(), 1.6);
  return sp.minKg + (sp.maxKg - sp.minKg) * t;
}
function fishValue(sp, weight) {
  return Math.max(1, Math.round(weight * sp.price * (0.85 + sp.rarity * 0.14)));
}

function spawnShadows() {
  state.shadows = [];
  const pool = SPECIES.filter((s) => s.spot === state.spot);
  for (let i = 0; i < 7; i++) {
    const sp = pool[Math.floor(rng() * pool.length)];
    state.shadows.push({
      species: sp, x: rand(430, 1220), y: rand(WATER_Y + 56, VIEW_H - 86),
      len: rand(52, 118) * (0.7 + sp.fight * 0.45), dir: rng() < 0.5 ? -1 : 1,
      speed: rand(14, 38), phase: rand(0, 6.28), nearBobber: false, alpha: rand(0.22, 0.42),
    });
  }
}

function startCharging() {
  if (state.phase !== "idle" || state.panel !== "none") return;
  if (state.baitCounts[state.baitIndex] <= 0) {
    toast(`Out of ${BAITS[state.baitIndex].name}! Buy more in the shop [B].`, "#ff9a7a");
    return;
  }
  state.phase = "charging";
  state.castPower = 0;
}
function releaseCast() {
  if (state.phase !== "charging") return;
  state.baitCounts[state.baitIndex]--;
  const rod = RODS[state.rodIndex];
  const { tipX, tipY } = rodTip(state);
  const speed = (6 + state.castPower * 11.5) * rod.cast;
  state.castFlight = {
    x: tipX, y: tipY,
    vx: Math.cos(state.aim) * speed, vy: Math.sin(state.aim) * speed,
  };
  state.phase = "casting";
  state.rodAngle = -0.3;
  sound.cast();
}
function landBobber(x) {
  const dist01 = clamp((x - 430) / 780, 0, 1);
  state.castDistance = dist01;
  state.bobber = { x: clamp(x, 420, 1175), y: WATER_Y };
  state.lineTarget = { x: state.bobber.x, y: WATER_Y - 4 };
  const { sp } = pickSpeciesForCast(dist01);
  state.pendingSpecies = sp;
  const band = timeBand(state.hour);
  let rate = BAITS[state.baitIndex].bite * WEATHERS[state.weather].bite;
  if (sp.time === band) rate *= 1.35;
  if (band === "night" && state.lantern) rate *= 2;
  state.biteTimer = rand(2.6, 6.4) / rate;
  state.nibbleTimer = rand(0.7, 1.6);
  state.phase = "waiting";
  splash(state.bobber.x, WATER_Y, 18);
  sound.splash();
  // Send the nearest shadow to investigate.
  let best = null, bestD = 1e9;
  for (const s of state.shadows) {
    const d = Math.abs(s.x - state.bobber.x);
    if (d < bestD) { bestD = d; best = s; }
  }
  if (best) { best.species = sp; best.investigating = true; }
}
function triggerBite() {
  state.phase = "bite";
  state.hookWindow = 0.9;
  splash(state.bobber.x, WATER_Y, 26);
  sound.bite();
}
function setHook() {
  if (state.phase !== "bite") {
    if (state.phase === "waiting") {
      toast("Too soon — wait for the plunge and the !", "#ff9a7a");
      state.biteTimer += 1.6;
      splash(state.bobber.x, WATER_Y, 10);
    }
    return;
  }
  const sp = state.pendingSpecies;
  const weight = rollWeight(sp);
  state.hooked = { species: sp, weight, value: fishValue(sp, weight) };
  state.fishMaxDistance = 14 + state.castDistance * 20;
  state.reelTime = 0;
  state.fishDistance = state.fishMaxDistance;
  state.tension = 0.34;
  state.slackTimer = 0;
  state.runTimer = rand(0.8, 1.6);
  state.fishRun = 0;
  state.phase = "reeling";
  sound.hook();
  splash(state.bobber.x, WATER_Y, 34);
  toast(`Hooked a ${sp.name}! Play the tension.`, RARITY[sp.rarity].color);
}
function loseFish(reason) {
  const name = state.hooked ? state.hooked.species.name : "fish";
  toast(reason === "snap" ? `Line snapped! The ${name} is gone.` : `It shook free — the ${name} escapes.`, "#ff9a7a");
  if (reason === "snap") sound.snap(); else sound.escape();
  if (state.fishPos) splash(state.fishPos.x, WATER_Y, 36);
  state.hooked = null; state.fishPos = null; state.lineTarget = null;
  state.phase = "idle"; state.tension = 0; state.rodBend = 0;
  gainXp(2);
}
function landCatch() {
  const c = state.hooked;
  const idx = SPECIES.indexOf(c.species);
  const isNew = !state.discovered.has(idx);
  state.discovered.add(idx);
  state.caughtToday++;
  state.totalCaught++;
  if (state.hour >= 19) state.nightCatches++;
  state.lastCatch = { ...c, isNew, released: false };
  state.logToday.push(state.lastCatch);
  state.hour = Math.min(21, state.hour + 0.14);
  gainXp(6 + c.species.rarity * 7 + Math.round(c.weight));
  sound.catchFanfare(c.species.rarity);
  splash(420, WATER_Y, 44);
  state.hooked = null; state.fishPos = null; state.lineTarget = null;
  state.phase = "catchCard"; state.tension = 0; state.rodBend = 0;
  checkQuests();
}
function keepCatch() {
  const c = state.lastCatch;
  if (!c || state.phase !== "catchCard") return;
  if (state.creel.length >= state.creelCap) {
    toast("Creel is full! Sell at the shop [B] or release this one.", "#ff9a7a");
    return;
  }
  state.creel.push(c);
  toast(`${c.species.name} counted — creel ${state.creel.length}/${state.creelCap}, worth ${creelWorth(state)}c.`);
  state.phase = "idle";
  maybeEndDay();
}
function releaseCatch() {
  const c = state.lastCatch;
  if (!c || state.phase !== "catchCard") return;
  c.released = true;
  c.value = 0;
  gainXp(4 + c.species.rarity * 3);
  toast(`Released the ${c.species.name}. The water remembers.`, "#a8e8a0");
  state.phase = "idle";
  maybeEndDay();
}

export function checkQuests() {
  QUESTS.forEach((q, i) => {
    if (state.questsDone.has(i)) return;
    let done = false;
    if (q.kind === "dayCatch") done = state.caughtToday >= q.need;
    else if (q.kind === "species") done = state.discovered.size >= q.need;
    else if (q.kind === "rarity") done = state.logToday.some((c) => c.species.rarity >= q.need) ||
      [...state.discovered].some((j) => SPECIES[j].rarity >= q.need);
    else if (q.kind === "weight") done = state.logToday.some((c) => c.weight >= q.need);
    else if (q.kind === "dayEarn") done = state.dayEarn >= q.need;
    else if (q.kind === "nightCatch") done = state.nightCatches >= q.need;
    if (done) {
      state.questsDone.add(i);
      state.coins += q.reward;
      toast(`QUEST DONE: ${q.name} +${q.reward}c`, "#ffd94a");
      sound.questDone();
    }
  });
}
state.nightCatches = 0;

function sellAll() {
  if (state.creel.length === 0) return;
  const count = state.creel.length;
  const worth = creelWorth(state);
  state.coins += worth;
  state.dayEarn += worth;
  state.creel = [];
  toast(`Sold ${count} fish for ${worth} coins. Day's worth: ${state.dayEarn}c.`, "#ffd94a");
  sound.coin();
  if (count >= 6 && !state.questsDone.has(1)) {
    state.questsDone.add(1);
    state.coins += QUESTS[1].reward;
    toast(`QUEST DONE: Full Creel +${QUESTS[1].reward}c`, "#ffd94a");
  }
  checkQuests();
  saveGame();
}
function maybeEndDay() {
  if (state.hour >= 21 && state.phase === "idle") {
    state.phase = "dayEnd";
    sound.dayEnd();
    saveGame();
  }
}
function nextDay() {
  state.day++;
  state.hour = 6.1;
  state.weather = Math.floor(rng() * WEATHERS.length);
  state.logToday = [];
  state.caughtToday = 0;
  state.dayEarn = 0;
  state.nightCatches = 0;
  state.phase = "idle";
  spawnShadows();
  toast(`Day ${state.day} · ${WEATHERS[state.weather].name}. ${WEATHERS[state.weather].desc}`);
  saveGame();
}

function handleAction(action) {
  sound.ensure();
  if (action === "start") {
    state.phase = "idle";
    spawnShadows();
    toast("Hold SPACE to charge your first cast.");
  } else if (action === "shop" || action === "log" || action === "spots" || action === "help") {
    state.panel = state.panel === action ? "none" : action;
    sound.uiClick();
  } else if (action === "closePanel") {
    state.panel = "none"; sound.uiClick();
  } else if (action === "mute") {
    state.muted = sound.toggleMute();
  } else if (action === "baitPrev") cycleBait(-1);
  else if (action === "baitNext") cycleBait(1);
  else if (action === "tabBaits") state.shopTab = 0;
  else if (action === "tabRods") state.shopTab = 1;
  else if (action === "tabUpgrades") state.shopTab = 2;
  else if (action === "sellAll") sellAll();
  else if (action === "keepCatch") keepCatch();
  else if (action === "releaseCatch") releaseCatch();
  else if (action === "nextDay") nextDay();
  else if (action.startsWith("buyBait:")) {
    const i = +action.split(":")[1], bait = BAITS[i];
    if (state.coins >= bait.price) {
      state.coins -= bait.price;
      state.baitCounts[i]++;
      state.baitIndex = i;
      sound.buy();
      toast(`${bait.name} ×${state.baitCounts[i]} — now equipped.`);
    }
  } else if (action.startsWith("buyRod:")) {
    const i = +action.split(":")[1], rod = RODS[i];
    if (i <= state.rodIndex) { state.rodIndex = i; toast(`${rod.name} equipped.`); }
    else if (i === state.rodIndex + 1 && state.coins >= rod.price) {
      state.coins -= rod.price;
      state.rodIndex = i;
      sound.buy();
      toast(`${rod.name}! Power ×${rod.power}, control ×${rod.control}.`, "#ffd94a");
    } else if (i > state.rodIndex + 1) toast("Buy rods in order — the shopkeeper insists.", "#ff9a7a");
  } else if (action.startsWith("buyUpgrade:")) {
    const i = +action.split(":")[1], up = UPGRADES[i];
    const cost = up.price * (state.upgrades[i] + 1);
    if (state.upgrades[i] < up.max && state.coins >= cost) {
      state.coins -= cost;
      state.upgrades[i]++;
      applyUpgrades();
      sound.buy();
      toast(`${up.name} level ${state.upgrades[i]}.`);
    }
  } else if (action.startsWith("travel:")) {
    const i = +action.split(":")[1], spot = SPOTS[i];
    if (state.level >= spot.unlock && state.coins >= spot.fee && state.spot !== i) {
      state.coins -= spot.fee;
      state.spot = i;
      state.hour = Math.min(20.6, state.hour + 0.5);
      state.panel = "none";
      state.phase = "idle";
      state.lineTarget = null; state.hooked = null; state.fishPos = null;
      spawnShadows();
      toast(`${spot.name} — ${spot.desc}`, "#ffd94a");
      sound.splash(true);
    }
  }
  saveGame();
}
function cycleBait(dir) {
  state.baitIndex = (state.baitIndex + dir + BAITS.length) % BAITS.length;
  toast(`${BAITS[state.baitIndex].name} ×${state.baitCounts[state.baitIndex]} — ${BAITS[state.baitIndex].desc}`);
  sound.uiClick();
}

// ---------------- Simulation ----------------
function updateReeling(dt) {
  const sp = state.hooked.species;
  const rod = RODS[state.rodIndex];
  state.runTimer -= dt;
  if (state.runTimer <= 0) {
    state.runTimer = rand(0.9, 2.0);
    const roll = rng();
    state.fishRunTarget = roll < 0.42 ? rand(0.55, 1) : roll < 0.72 ? rand(-1, -0.5) : rand(-0.25, 0.3);
    if (state.fishRunTarget > 0.6) sound.strain();
  }
  state.fishRun += ((state.fishRunTarget || 0) - state.fishRun) * Math.min(1, dt * 3.2);
  state.reelTime = (state.reelTime || 0) + dt;
  const tired = Math.max(0.38, 1 - state.reelTime / 26); // long fights favour the angler
  const fight = sp.fight * tired;
  const lineBonus = 1 + state.upgrades[1] * 0.18;
  if (state.reeling) {
    state.tension += dt * (0.2 + fight * 0.2 + Math.max(0, state.fishRun) * 0.3) / (rod.control * lineBonus);
    const pull = (4.3 * rod.power * (1 + state.upgrades[2] * 0.15)) / (0.65 + fight * 0.75);
    state.fishDistance -= dt * pull * (state.fishRun > 0.4 ? 0.25 : 1);
    state.reelTickTimer = (state.reelTickTimer || 0) - dt;
    if (state.reelTickTimer <= 0) { sound.reelTick(); state.reelTickTimer = 0.09; }
  } else {
    state.tension -= dt * 0.72;
    state.fishDistance += dt * Math.max(0, state.fishRun) * (1.1 + fight * 1.5);
  }
  if (state.fishRun < -0.4) state.fishDistance -= dt * 1.5; // charging fish comes to you
  state.tension = clamp(state.tension, 0, 1.12);
  state.fishDistance = clamp(state.fishDistance, 0, state.fishMaxDistance * 1.25);
  state.rodBend = clamp(state.tension, 0, 1) * 0.9;
  state.rodAngle = -0.52 + state.tension * 0.22;

  if (state.tension >= 1.02) { loseFish("snap"); return; }
  if (state.tension < 0.09) {
    state.slackTimer += dt;
    if (state.slackTimer > 2.1) { loseFish("slack"); return; }
  } else state.slackTimer = Math.max(0, state.slackTimer - dt * 2);
  if (state.fishDistance <= 2.4) { landCatch(); return; }

  // Fish position: distance maps to x; it leaps when running hard.
  const t01 = state.fishDistance / state.fishMaxDistance;
  const fx = 430 + t01 * 560;
  const leap = state.fishRun > 0.55 ? Math.abs(Math.sin(state.time * 5.2)) * 64 : 0;
  const fy = WATER_Y + 34 - leap + Math.sin(state.time * 7) * 7;
  const len = clamp(120 + state.hooked.weight * 16, 130, 300);
  state.fishPos = { x: fx, y: fy, len, flip: state.fishRun < -0.2 ? false : true };
  state.lineTarget = { x: fx - len * 0.42, y: fy - 4 };
  if (leap > 52 && rng() < dt * 9) splash(fx, WATER_Y, 12);
}

function update(dt) {
  state.time += dt;
  for (const p of state.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.life -= dt * 1.5;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += dt * 66; r.life -= dt * 1.1; }
  state.ripples = state.ripples.filter((r) => r.life > 0);
  for (const toastItem of state.toasts) toastItem.life -= dt;
  state.toasts = state.toasts.filter((x) => x.life > 0);

  // Ambient shadows swim; the investigating one homes to the bobber.
  for (const s of state.shadows) {
    if (s.investigating && state.bobber && (state.phase === "waiting" || state.phase === "bite")) {
      const dx = state.bobber.x - s.x;
      s.dir = dx >= 0 ? 1 : -1;
      s.x += clamp(dx, -1, 1) * dt * 52;
      s.y += ((WATER_Y + 52) - s.y) * dt * 1.6;
      s.nearBobber = Math.abs(dx) < 190;
    } else {
      s.x += s.dir * s.speed * dt;
      s.y += Math.sin(state.time * 1.4 + s.phase) * dt * 7;
      if (s.x > 1240) s.dir = -1;
      if (s.x < 400) s.dir = 1;
      s.nearBobber = false;
    }
  }

  if (state.phase === "title" || state.phase === "dayEnd" || state.panel !== "none") return;

  // The clock: about 70 real seconds per game hour.
  if (state.phase !== "catchCard") state.hour += dt / 70;
  if (state.keys.has("KeyA")) state.aim = clamp(state.aim - dt * 0.9, -1.25, -0.18);
  if (state.keys.has("KeyD")) state.aim = clamp(state.aim + dt * 0.9, -1.25, -0.18);

  if (state.phase === "idle") {
    state.rodAngle += (-0.62 - state.rodAngle) * dt * 5;
    state.rodBend *= 1 - dt * 5;
    maybeEndDay();
  } else if (state.phase === "charging") {
    state.castPower = clamp(state.castPower + dt * 0.85, 0, 1);
    state.rodAngle = -0.62 - state.castPower * 0.55;
    state.rodBend = state.castPower * 0.4;
  } else if (state.phase === "casting") {
    const f = state.castFlight;
    f.vy += 0.34; f.x += f.vx; f.y += f.vy;
    state.lineTarget = { x: f.x, y: f.y };
    state.rodAngle += (-0.45 - state.rodAngle) * dt * 6;
    if (f.y >= WATER_Y) landBobber(f.x);
  } else if (state.phase === "waiting") {
    state.rodAngle = -0.5;
    state.biteTimer -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.biteTimer > 0.5) {
      state.nibbleTimer = rand(0.8, 1.9);
      splash(state.bobber.x, WATER_Y, 5, "#eaf6fb", 1.4);
      sound.nibble();
      toast("Nibble… wait for the plunge.", "#cfe3e0");
    }
    if (state.biteTimer <= 0) triggerBite();
  } else if (state.phase === "bite") {
    state.hookWindow -= dt;
    if (state.hookWindow <= 0) {
      toast("It stole the bait! Cast again.", "#ff9a7a");
      state.phase = "idle";
      state.lineTarget = null;
      for (const s of state.shadows) s.investigating = false;
    }
  } else if (state.phase === "reeling") {
    updateReeling(dt);
  }
}

// ---------------- Input ----------------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * VIEW_W,
    y: (event.clientY - rect.top) / rect.height * VIEW_H,
  };
}
function pressAction() {
  sound.ensure();
  if (state.phase === "title") { handleAction("start"); return; }
  if (state.panel !== "none") return;
  if (state.phase === "idle") startCharging();
  else if (state.phase === "waiting" || state.phase === "bite") setHook();
  else if (state.phase === "reeling") state.reeling = true;
}
function releaseAction() {
  if (state.phase === "charging") releaseCast();
  state.reeling = false;
}
canvas.addEventListener("mousemove", (event) => {
  state.mouse = canvasPos(event);
  if (state.phase === "idle" || state.phase === "charging") {
    const { handX, handY } = rodTip(state);
    const angle = Math.atan2(state.mouse.y - handY, Math.max(60, state.mouse.x - handX));
    if (state.mouse.x > handX + 80) state.aim = clamp(angle, -1.25, -0.18);
  }
});
canvas.addEventListener("mousedown", (event) => {
  state.mouse = canvasPos(event);
  const hit = [...state.buttons].reverse().find((b) =>
    state.mouse.x >= b.x && state.mouse.x <= b.x + b.w && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h);
  if (hit) { handleAction(hit.action); return; }
  pressAction();
});
window.addEventListener("mouseup", releaseAction);
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  state.keys.add(event.code);
  sound.ensure();
  if (event.code === "Space") { event.preventDefault(); pressAction(); }
  else if (event.code === "Enter") {
    if (state.phase === "title") handleAction("start");
    else if (state.phase === "catchCard") keepCatch();
    else if (state.phase === "dayEnd") nextDay();
  } else if (event.code === "KeyR" && state.phase === "catchCard") releaseCatch();
  else if (event.code === "KeyB") handleAction("shop");
  else if (event.code === "KeyL") handleAction("log");
  else if (event.code === "KeyM") handleAction("spots");
  else if (event.code === "KeyH") handleAction("help");
  else if (event.code === "KeyQ") cycleBait(-1);
  else if (event.code === "KeyE") cycleBait(1);
  else if (event.code === "KeyN") { state.muted = sound.toggleMute(); }
  else if (event.code === "Escape") state.panel = "none";
});
window.addEventListener("keyup", (event) => {
  state.keys.delete(event.code);
  if (event.code === "Space") releaseAction();
});

// ---------------- Persistence ----------------
function saveGame() {
  if (SHOT) return;
  try {
    localStorage.setItem("tideledger-save-v1", JSON.stringify({
      day: state.day, coins: state.coins, level: state.level, xp: state.xp,
      xpNext: state.xpNext, totalCaught: state.totalCaught, spot: state.spot,
      baitCounts: state.baitCounts, baitIndex: state.baitIndex, rodIndex: state.rodIndex,
      upgrades: state.upgrades, discovered: [...state.discovered],
      questsDone: [...state.questsDone],
    }));
  } catch { /* storage unavailable: play session-only */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem("tideledger-save-v1");
    if (!raw) return;
    const s = JSON.parse(raw);
    Object.assign(state, {
      day: s.day ?? 1, coins: s.coins ?? 60, level: s.level ?? 1, xp: s.xp ?? 0,
      xpNext: s.xpNext ?? 70, totalCaught: s.totalCaught ?? 0, spot: s.spot ?? 0,
      baitCounts: s.baitCounts ?? state.baitCounts, baitIndex: s.baitIndex ?? 0,
      rodIndex: s.rodIndex ?? 0, upgrades: s.upgrades ?? state.upgrades,
    });
    state.discovered = new Set(s.discovered || []);
    state.questsDone = new Set(s.questsDone || []);
    applyUpgrades();
  } catch { /* fresh start */ }
}

// ---------------- Screenshot staging ----------------
// ?shot=cover|catch|shop|spots stages a real mid-game state of this same
// code (seeded), so screenshots show the game exactly as it plays.
function stagedCatch(speciesName, weight) {
  const sp = SPECIES.find((s) => s.name === speciesName);
  return { species: sp, weight, value: fishValue(sp, weight), isNew: false, released: false };
}
function stageScreenshot(kind) {
  state.phase = "idle";
  state.day = 3; state.level = 5; state.xp = 96; state.xpNext = 295;
  state.coins = 486; state.totalCaught = 41;
  state.baitCounts = [9, 4, 3, 6, 2, 1, 2, 0];
  state.rodIndex = 2; state.upgrades = [1, 1, 0, 1, 1, 1];
  applyUpgrades();
  state.discovered = new Set(Array.from({ length: 23 }, (_, i) => i));
  state.questsDone = new Set([0, 1, 2, 4]);
  const ledger = [
    stagedCatch("Reef Damsel", 0.2), stagedCatch("Parrot Wrasse", 1.1),
    stagedCatch("Sunset Anthias", 0.3), stagedCatch("Lionfish", 0.9),
    stagedCatch("Moray Eel", 3.8), stagedCatch("Lagoon Grouper", 7.4),
    stagedCatch("Parrot Wrasse", 1.4), stagedCatch("Prism Angel", 0.7),
    stagedCatch("Sunset Anthias", 0.35),
  ];
  state.logToday = ledger;
  state.caughtToday = ledger.length;
  state.creel = ledger.slice(2);
  state.dayEarn = 214;

  if (kind === "cover") {
    state.spot = 2; state.hour = 17.85; state.weather = 3;
    state.baitIndex = 6;
    const sp = SPECIES.find((s) => s.name === "Crown Manta");
    state.hooked = { species: sp, weight: 24.6, value: fishValue(sp, 24.6) };
    state.phase = "reeling";
    state.tension = 0.64; state.fishRun = 0.82; state.fishRunTarget = 0.82;
    state.fishDistance = 13.5; state.fishMaxDistance = 38;
    state.rodAngle = -0.38; state.rodBend = 0.58; state.reeling = true;
    state.fishPos = { x: 668, y: WATER_Y - 26, len: 318, flip: true };
    state.lineTarget = { x: 668 - 318 * 0.42, y: WATER_Y - 30 };
    spawnShadows();
    for (let i = 0; i < 42; i++) {
      state.particles.push({
        x: 668 + rand(-150, 150), y: WATER_Y + rand(-66, 4),
        vx: rand(-2, 2), vy: rand(-3, 0), r: rand(1.8, 4.6), life: rand(0.55, 1), color: "#eaf6fb",
      });
    }
    state.ripples.push({ x: 668, r: 96, life: 0.9 }, { x: 668, r: 52, life: 1 });
    state.toasts = [{ text: "Hooked a Crown Manta! Play the tension.", color: "#ffb84d", life: 99 }];
  } else if (kind === "catch") {
    state.spot = 0; state.hour = 7.1; state.weather = 0; state.baitIndex = 6;
    state.phase = "catchCard";
    const c = stagedCatch("Kingfisher Koi", 2.34);
    c.isNew = true;
    state.lastCatch = c;
    state.logToday = [...ledger.slice(0, 4), c];
    state.caughtToday = 5;
    state.creel = ledger.slice(0, 4);
    state.discovered = new Set(Array.from({ length: 18 }, (_, i) => i));
    spawnShadows();
  } else if (kind === "shop") {
    state.spot = 2; state.hour = 16.4; state.weather = 1; state.baitIndex = 3;
    state.coins = 742;
    state.panel = "shop"; state.shopTab = 0;
    spawnShadows();
  } else if (kind === "log") {
    state.spot = 2; state.hour = 15.2; state.weather = 0;
    state.panel = "log";
    spawnShadows();
  } else if (kind === "spots") {
    state.spot = 2; state.hour = 12.6; state.weather = 0; state.level = 6;
    state.panel = "spots";
    spawnShadows();
  }
}

// ---------------- Render loop ----------------
function render() {
  state.buttons = [];
  drawScene(ctx, state, state.time);
  if (state.phase === "title") {
    drawTitle(ctx, state, state.time);
  } else {
    drawHud(ctx, state, state.time);
    if (state.phase === "catchCard") drawCatchCard(ctx, state, state.time);
    if (state.phase === "dayEnd") drawDaySummary(ctx, state);
    if (state.panel === "shop") drawShop(ctx, state, state.time);
    else if (state.panel === "log") drawLog(ctx, state, state.time);
    else if (state.panel === "spots") drawSpots(ctx, state, state.time);
    else if (state.panel === "help") drawHelp(ctx, state);
  }
}
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!SHOT) update(dt);
  else {
    // Staged shots keep gentle ambient motion but a frozen game state.
    state.time += dt;
    for (const s of state.shadows) {
      s.x += s.dir * s.speed * dt * 0.5;
      if (s.x > 1240) s.dir = -1;
      if (s.x < 400) s.dir = 1;
    }
  }
  render();
  requestAnimationFrame(frame);
}

if (SHOT) stageScreenshot(SHOT);
else { loadGame(); spawnShadows(); }
applyUpgrades();
requestAnimationFrame(frame);

// Exposed for headless playtests (not used by the game itself).
window.__tideledger = { state, handleAction, pickSpeciesForCast, startCharging, releaseCast, setHook, SPECIES, SPOTS };
