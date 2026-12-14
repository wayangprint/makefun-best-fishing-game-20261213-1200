// Tidebound Angler — cast, hook on the bite, and land the fish against line tension.
import { SPECIES, RARITY, RARITY_COLOR, SPOTS, GEAR, PHASES } from "./data.js";
import { sfx, toggleSound } from "./audio.js";

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const W = cv.width, H = cv.height, WATER_Y = 400;
const params = new URLSearchParams(location.search);
let seed = Number(params.get("seed") || 7);
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const S = {
  mode: "idle",           // idle | charging | flying | waiting | bite | reeling | caught | snapped
  spot: 0, unlocked: [true, false, false], coins: 0, day: 1, phase: 0, castsToday: 0,
  gear: { rod: 0, line: 0, lure: 0 }, log: [], totalCaught: 0, earnedToday: 0, bestKg: 0,
  power: 0, bobber: null, fish: null, tension: 0, progress: 0, stamina: 1,
  biteAt: 0, biteWindow: 0, msg: "Hold SPACE to charge your cast!", msgT: 0,
  particles: [], ripples: [], shadows: [], t: 0, holding: false, combo: 0, lastCatch: null,
};
for (let i = 0; i < 7; i++) S.shadows.push({ x: 350 + rnd() * 780, y: WATER_Y + 40 + rnd() * 150, v: (rnd() - 0.5) * 22, s: 0.6 + rnd() * 1.1, ph: rnd() * 9 });

const phaseName = () => PHASES[S.phase];
function say(m) { S.msg = m; S.msgT = 4; }
function splash(x, y, n = 16, color = "#dff6ff") {
  for (let i = 0; i < n; i++) S.particles.push({ x, y, vx: (rnd() - 0.5) * 190, vy: -60 - rnd() * 170, life: 0.7, color, r: 2 + rnd() * 3 });
  S.ripples.push({ x, y, r: 6, life: 1 });
}

function pickFish() {
  const pool = SPECIES.filter((f) => f.spot === S.spot);
  const lureBoost = 1 + S.gear.lure * 0.9;
  const weights = pool.map((f) => {
    let w = [46, 24, 9, 2.2][f.rarity] * (f.rarity >= 2 ? lureBoost : 1);
    if (f.when === "dawn" && S.phase === 0) w *= 6;
    if (f.when === "dusk" && S.phase === 4) w *= 6;
    if (f.when === "night" && S.phase === 5) w *= 6;
    if (f.when && !((f.when === "dawn" && S.phase === 0) || (f.when === "dusk" && S.phase === 4) || (f.when === "night" && S.phase === 5))) w *= 0.15;
    return w;
  });
  let roll = rnd() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}

function startCharge() {
  if (S.mode !== "idle") return;
  S.mode = "charging"; S.power = 0;
}
function releaseCast() {
  if (S.mode !== "charging") return;
  const dist = 260 + S.power * (520 + S.gear.rod * 70);
  S.bobber = { x: 215, y: WATER_Y - 120, tx: Math.min(W - 60, 215 + dist), ty: WATER_Y + 14 + rnd() * 30, t: 0 };
  S.mode = "flying"; S.castsToday++; sfx.cast();
}
function press() {
  if (S.mode === "idle") startCharge();
  else if (S.mode === "bite") hookFish();
}
function release() {
  if (S.mode === "charging") releaseCast();
}
function hookFish() {
  const sp = pickFish();
  const kg = sp.kg[0] + rnd() * (sp.kg[1] - sp.kg[0]);
  S.fish = { ...sp, kg, run: 0, runT: 0 };
  S.mode = "reeling"; S.tension = 0.35; S.progress = 0; S.stamina = 1;
  sfx.hook(); splash(S.bobber.x, S.bobber.y, 22);
  say(`Hooked something ${sp.rarity >= 2 ? "BIG" : "lively"}! Hold to reel, ease off when it runs!`);
}
function landFish() {
  const f = S.fish;
  const value = Math.round(f.price * (0.7 + (f.kg / f.kg[1] || 1) * 0.6) * (1 + S.combo * 0.1));
  S.coins += value; S.earnedToday += value; S.totalCaught++; S.combo++;
  S.bestKg = Math.max(S.bestKg, f.kg);
  S.log.unshift({ name: f.name, kg: f.kg, value, rarity: f.rarity, day: S.day, phase: phaseName(), spot: SPOTS[S.spot].name });
  S.lastCatch = { ...f, value };
  S.mode = "caught"; S.msgT = 5;
  say(`${RARITY[f.rarity]} ${f.name} — ${f.kg.toFixed(1)} kg, sold for ${value} coins!`);
  sfx.catch(f.rarity >= 2); setTimeout(() => sfx.coin(), 420);
  splash(300, WATER_Y + 6, 30, "#ffe9a8");
  advancePhase();
}
function loseFish(why) {
  S.mode = "idle"; S.fish = null; S.bobber = null; S.combo = 0;
  say(why); sfx.snap(); advancePhase();
}
function advancePhase() {
  S.phase++;
  if (S.phase >= PHASES.length) {
    S.phase = 0; S.day++;
    say(`Day ${S.day - 1} done — earned ${S.earnedToday} coins. A new dawn breaks!`);
    S.earnedToday = 0; S.castsToday = 0;
  }
}

function update(dt) {
  S.t += dt; S.msgT = Math.max(0, S.msgT - dt);
  for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  S.particles = S.particles.filter((p) => p.life > 0);
  for (const r of S.ripples) { r.r += 46 * dt; r.life -= dt * 0.8; }
  S.ripples = S.ripples.filter((r) => r.life > 0);
  for (const sh of S.shadows) {
    sh.x += sh.v * dt; sh.ph += dt * 3;
    if (sh.x < 300) sh.v = Math.abs(sh.v); if (sh.x > W - 40) sh.v = -Math.abs(sh.v);
  }
  if (S.mode === "charging") S.power = Math.min(1, S.power + dt * 0.85);
  if (S.mode === "flying" && S.bobber) {
    const b = S.bobber; b.t += dt * 1.5;
    const k = Math.min(1, b.t);
    b.x = 215 + (b.tx - 215) * k;
    b.y = (WATER_Y - 120) + (b.ty - (WATER_Y - 120)) * k - Math.sin(k * Math.PI) * 130;
    if (k >= 1) {
      S.mode = "waiting"; splash(b.x, b.y, 18); sfx.splash();
      S.biteAt = S.t + 1.6 + rnd() * 3.4 - S.gear.lure * 0.25;
      say("Bobber down… watch it. Tap the instant you see !");
    }
  }
  if (S.mode === "waiting" && S.t >= S.biteAt) {
    S.mode = "bite"; S.biteWindow = 0.85; sfx.bite();
    splash(S.bobber.x, S.bobber.y, 12);
  }
  if (S.mode === "bite") {
    S.biteWindow -= dt;
    if (S.biteWindow <= 0) loseFish("Too slow — it stole the bait and slipped away.");
  }
  if (S.mode === "reeling" && S.fish) {
    const f = S.fish;
    f.runT -= dt;
    if (f.runT <= 0) { f.run = rnd() < 0.45 ? 1 : 0; f.runT = 0.9 + rnd() * 1.4; }
    const safeTop = 0.72 + S.gear.line * 0.06;
    if (S.holding) {
      S.tension += dt * (0.34 + f.fight * 0.16) * (f.run ? 1.9 : 1);
      S.progress += dt * (0.16 + S.gear.rod * 0.035) * (f.run ? 0.25 : 1);
      if (Math.random() < 0.5) sfx.reel();
    } else {
      S.tension -= dt * 0.55;
      S.progress -= dt * 0.02 * f.fight;
    }
    S.stamina -= dt * (S.holding && !f.run ? 0.09 : 0.02);
    S.progress = Math.max(0, Math.min(1, S.progress + (S.stamina <= 0 ? dt * 0.1 : 0)));
    S.tension = Math.max(0, S.tension);
    if (S.tension >= 1) loseFish("SNAP! The line broke under the strain.");
    else if (S.progress >= 1) landFish();
    if (S.bobber) { S.bobber.x += ((330 + (1 - S.progress) * 560) - S.bobber.x) * dt * 2; S.bobber.y = WATER_Y + 26 + Math.sin(S.t * 9) * 7; }
    if (Math.random() < dt * 6 && S.bobber) splash(S.bobber.x, S.bobber.y, 4);
  }
  if (S.mode === "caught" && S.msgT <= 0) { S.mode = "idle"; S.fish = null; S.bobber = null; say("Cast again — the tide waits for no one."); }
  document.getElementById("hudLeft").textContent = `Day ${S.day} · ${phaseName()} · ${SPOTS[S.spot].name}`;
  document.getElementById("hudRight").textContent = `🪙 ${S.coins} · 🐟 ${S.totalCaught} caught · best ${S.bestKg.toFixed(1)} kg`;
}

// ---------- drawing ----------
function drawFishShape(x, y, s, body, fin, flip = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.globalAlpha = alpha;
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fin;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-52, -17); ctx.lineTo(-52, 17); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(10, -26); ctx.lineTo(18, -11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffffaa";
  ctx.beginPath(); ctx.ellipse(6, 4, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10222e"; ctx.beginPath(); ctx.arc(22, -4, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#10222e88"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(30, 3, 6, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}
function draw() {
  const spot = SPOTS[S.spot];
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  spot.sky.forEach((c, i) => sky.addColorStop(i / (spot.sky.length - 1), c));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  // sun / moon by phase
  const sunX = 180 + S.phase * 170, sunY = 190 - Math.sin((S.phase / 5) * Math.PI) * 120;
  if (S.phase === 5 || S.spot === 2) {
    ctx.fillStyle = "#f4f1de"; ctx.beginPath(); ctx.arc(980, 96, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = spot.sky[0]; ctx.beginPath(); ctx.arc(966, 86, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 70; i++) ctx.fillRect((i * 173) % W, (i * 67) % 230, 2, 2);
  } else {
    const g = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 90);
    g.addColorStop(0, "#fff3b0"); g.addColorStop(1, "#fff3b000");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sunX, sunY, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  }
  // hills + mangroves
  ctx.fillStyle = spot.hill; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.008 + S.spot * 2) * 34);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  if (S.spot === 1) {
    ctx.strokeStyle = "#1b4332"; ctx.lineWidth = 7;
    for (const tx of [430, 700, 1010]) {
      ctx.beginPath(); ctx.moveTo(tx, WATER_Y + 6); ctx.quadraticCurveTo(tx + 8, WATER_Y - 90, tx - 6, WATER_Y - 140); ctx.stroke();
      ctx.fillStyle = "#2d6a4f";
      for (const [dx, dy, r] of [[-34, -150, 42], [26, -162, 48], [0, -186, 40]]) { ctx.beginPath(); ctx.arc(tx + dx, WATER_Y + dy, r, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  // water
  const wat = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, spot.water[0]); wat.addColorStop(1, spot.water[1]);
  ctx.fillStyle = wat; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  ctx.strokeStyle = "#ffffff55"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 14 + (i * 37) % 190, x = ((i * 211 + S.t * (14 + i % 5 * 6)) % (W + 120)) - 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 4, x + 44, y); ctx.stroke();
  }
  for (const sh of S.shadows) drawFishShape(sh.x, sh.y + Math.sin(sh.ph) * 5, sh.s, "#06283b", "#06283b", sh.v >= 0 ? 1 : -1, 0.4);
  for (const r of S.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.life) * 0.7})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // pier + angler
  ctx.fillStyle = "#6f4e37"; ctx.fillRect(0, WATER_Y + 34, 300, 16);
  ctx.fillStyle = "#59391f";
  for (const px of [26, 120, 214, 282]) ctx.fillRect(px, WATER_Y + 34, 14, 90);
  ctx.strokeStyle = "#8a6544"; ctx.lineWidth = 3;
  for (let x = 8; x < 300; x += 36) { ctx.beginPath(); ctx.moveTo(x, WATER_Y + 34); ctx.lineTo(x + 18, WATER_Y + 50); ctx.stroke(); }
  const ax = 238, ay = WATER_Y + 34;
  ctx.fillStyle = "#173a5e"; ctx.fillRect(ax - 11, ay - 62, 22, 40);           // coat
  ctx.fillStyle = "#f2c29b"; ctx.beginPath(); ctx.arc(ax, ay - 74, 13, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = "#c98a1b"; ctx.fillRect(ax - 19, ay - 86, 38, 7);           // hat brim
  ctx.fillRect(ax - 11, ay - 99, 22, 14);
  ctx.strokeStyle = "#173a5e"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 22); ctx.lineTo(ax - 12, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 22); ctx.lineTo(ax + 14, ay); ctx.stroke();
  // rod, bent by tension / charge
  const bend = S.mode === "charging" ? S.power * 46 : S.mode === "reeling" ? S.tension * 60 : 8;
  const tipX = ax + 118, tipY = ay - 148 + bend;
  ctx.strokeStyle = "#3d2b1f"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 52);
  ctx.quadraticCurveTo(ax + 74, ay - 128 + bend * 0.4, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = "#f2c29b"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 54); ctx.lineTo(ax + 34, ay - 66); ctx.stroke();
  // line + bobber + fish
  if (S.bobber && S.mode !== "idle") {
    const b = S.bobber;
    ctx.strokeStyle = "#ffffffcc"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + b.x) / 2, Math.min(tipY, b.y) + 46 + S.tension * -30, b.x, b.y); ctx.stroke();
    if (S.mode === "reeling" && S.fish) {
      const f = S.fish, leap = Math.max(0, Math.sin(S.t * 2.4)) * 46;
      drawFishShape(b.x + 26, b.y + 16 - leap, 0.9 + Math.min(1.6, f.kg / 9), f.body, f.fin, -1);
    }
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(b.x, b.y, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI); ctx.fill();
    if (S.mode === "bite") {
      ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#7a4d00"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x, b.y - 52, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7a4d00"; ctx.font = "900 30px Trebuchet MS"; ctx.textAlign = "center";
      ctx.fillText("!", b.x, b.y - 41);
    }
  }
  if (S.mode === "caught" && S.lastCatch) {
    const f = S.lastCatch;
    ctx.fillStyle = "#06283bd9"; roundRect(330, 92, 520, 210, 18); ctx.fill();
    ctx.strokeStyle = RARITY_COLOR[f.rarity]; ctx.lineWidth = 3; roundRect(330, 92, 520, 210, 18); ctx.stroke();
    drawFishShape(590, 178, 1.7 + Math.min(1.2, f.kg / 12), f.body, f.fin, 1);
    ctx.textAlign = "center";
    ctx.fillStyle = RARITY_COLOR[f.rarity]; ctx.font = "900 30px Trebuchet MS";
    ctx.fillText(`${RARITY[f.rarity].toUpperCase()} CATCH!`, 590, 136);
    ctx.fillStyle = "#ffffff"; ctx.font = "700 25px Trebuchet MS";
    ctx.fillText(`${f.name} · ${f.kg.toFixed(1)} kg`, 590, 252);
    ctx.fillStyle = "#ffd166"; ctx.font = "700 22px Trebuchet MS";
    ctx.fillText(`Sold for ${f.value} coins  ·  combo x${S.combo}`, 590, 284);
  }
  for (const p of S.particles) {
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // meters
  if (S.mode === "charging") meter(430, H - 64, 320, S.power, "#ffd166", "CAST POWER");
  if (S.mode === "reeling") {
    const safeTop = 0.72 + S.gear.line * 0.06;
    ctx.fillStyle = "#06283bd9"; roundRect(400, H - 92, 380, 66, 12); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "700 14px Trebuchet MS"; ctx.textAlign = "left";
    ctx.fillText(S.fish && S.fish.run ? "IT'S RUNNING — LET GO!" : "TENSION", 420, H - 68);
    ctx.fillStyle = "#274b5e"; roundRect(420, H - 60, 340, 16, 8); ctx.fill();
    ctx.fillStyle = "#e63946"; ctx.fillRect(420 + 340 * safeTop, H - 60, 340 * (1 - safeTop), 16);
    ctx.fillStyle = S.tension > safeTop ? "#ff5964" : "#7bf1a8";
    roundRect(420, H - 60, 340 * Math.min(1, S.tension), 16, 8); ctx.fill();
    ctx.fillStyle = "#ffd166"; roundRect(420, H - 38, 340 * S.progress, 8, 4); ctx.fill();
  }
  if (S.msg && S.mode !== "caught") {
    ctx.font = "700 21px Trebuchet MS"; ctx.textAlign = "center";
    const w = ctx.measureText(S.msg).width + 44;
    ctx.fillStyle = "#06283bcc"; roundRect((W - w) / 2, 52, w, 42, 21); ctx.fill();
    ctx.fillStyle = "#eaf6fb"; ctx.fillText(S.msg, W / 2, 80);
  }
}
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function meter(x, y, w, k, color, label) {
  ctx.fillStyle = "#06283bd9"; roundRect(x - 14, y - 30, w + 28, 58, 12); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "700 14px Trebuchet MS"; ctx.textAlign = "left";
  ctx.fillText(label, x, y - 10);
  ctx.fillStyle = "#274b5e"; roundRect(x, y, w, 16, 8); ctx.fill();
  ctx.fillStyle = color; roundRect(x, y, w * k, 16, 8); ctx.fill();
}

// ---------- panels ----------
const panel = document.getElementById("panel");
function showLog() {
  const rows = S.log.slice(0, 14).map((e) =>
    `<tr><td style="color:${RARITY_COLOR[e.rarity]}"><b>${e.name}</b></td><td>${e.kg.toFixed(1)} kg</td><td>${e.value} 🪙</td><td>${e.spot}</td><td>Day ${e.day} ${e.phase}</td></tr>`).join("");
  const speciesRows = SPECIES.map((f) => {
    const got = S.log.find((e) => e.name === f.name);
    return `<tr><td>${got ? "✔" : "·"}</td><td style="color:${RARITY_COLOR[f.rarity]}">${got ? f.name : "??? " + RARITY[f.rarity]}</td><td>${SPOTS[f.spot].name}${f.when ? " · " + f.when : ""}</td></tr>`;
  }).join("");
  panel.innerHTML = `<button class="close" onclick="document.getElementById('panel').style.display='none'">✕ Close</button>
    <h2>📖 Catch Log — ${S.totalCaught} fish · ${S.coins} coins · best ${S.bestKg.toFixed(1)} kg</h2>
    <table><tr><th>Fish</th><th>Weight</th><th>Value</th><th>Spot</th><th>When</th></tr>${rows || '<tr><td colspan="5">Nothing yet — cast a line!</td></tr>'}</table>
    <h2 style="margin-top:16px">Species guide (${new Set(S.log.map((e) => e.name)).size}/${SPECIES.length} found)</h2>
    <table>${speciesRows}</table>`;
  panel.style.display = "block";
}
function showShop() {
  const rows = GEAR.map((g) => {
    const lvl = S.gear[g.key], next = lvl + 1;
    const btn = next < g.tiers.length
      ? `<button data-buy="${g.key}" ${S.coins < g.prices[next] ? "disabled" : ""}>Buy ${g.tiers[next]} · ${g.prices[next]}🪙</button>`
      : "<b>MAX</b>";
    return `<div class="shoprow"><div><b>${g.name}: ${g.tiers[lvl]}</b> ${"★".repeat(lvl + 1)}<br><small>${g.desc}</small></div>${btn}</div>`;
  }).join("");
  const spots = SPOTS.map((s, i) => `<div class="shoprow"><div><b>${s.name}</b><br><small>${S.unlocked[i] ? "Unlocked" : "New species await"}</small></div>
    ${S.unlocked[i] ? "" : `<button data-unlock="${i}" ${S.coins < s.cost ? "disabled" : ""}>Unlock · ${s.cost}🪙</button>`}</div>`).join("");
  panel.innerHTML = `<button class="close" onclick="document.getElementById('panel').style.display='none'">✕ Close</button>
    <h2>🛒 Tackle Shop — you have ${S.coins} coins</h2>${rows}<h2 style="margin-top:14px">Fishing spots</h2>${spots}`;
  panel.style.display = "block";
  panel.querySelectorAll("[data-buy]").forEach((b) => b.onclick = () => {
    const g = GEAR.find((x) => x.key === b.dataset.buy), next = S.gear[g.key] + 1;
    if (S.coins >= g.prices[next]) { S.coins -= g.prices[next]; S.gear[g.key] = next; sfx.coin(); say(`New ${g.name}: ${g.tiers[next]}!`); showShop(); }
  });
  panel.querySelectorAll("[data-unlock]").forEach((b) => b.onclick = () => {
    const i = Number(b.dataset.unlock);
    if (S.coins >= SPOTS[i].cost) { S.coins -= SPOTS[i].cost; S.unlocked[i] = true; setSpot(i); sfx.coin(); showShop(); }
  });
}
function setSpot(i) {
  if (!S.unlocked[i]) { say(`${SPOTS[i].name} costs ${SPOTS[i].cost} coins — open the Tackle Shop.`); return; }
  S.spot = i; S.mode = "idle"; S.bobber = null; S.fish = null;
  document.querySelectorAll(".spot").forEach((b) => b.classList.toggle("on", Number(b.dataset.spot) === i));
  say(`Now fishing ${SPOTS[i].name}.`);
}
document.querySelectorAll(".spot").forEach((b) => b.onclick = () => setSpot(Number(b.dataset.spot)));
document.getElementById("btnLog").onclick = showLog;
document.getElementById("btnShop").onclick = showShop;
document.getElementById("btnSound").onclick = (e) => { e.target.textContent = toggleSound() ? "🔊 Sound" : "🔇 Muted"; };

addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.repeat) { e.preventDefault(); S.holding = true; press(); }
  if (e.code === "KeyL") showLog();
  if (e.code === "KeyB") showShop();
  if (e.code === "Escape") panel.style.display = "none";
});
addEventListener("keyup", (e) => { if (e.code === "Space") { S.holding = false; release(); } });
cv.addEventListener("pointerdown", () => { S.holding = true; press(); });
addEventListener("pointerup", () => { if (S.holding) { S.holding = false; release(); } });

// staged scenes for screenshots (?shot=…)
const shot = params.get("shot");
if (shot === "play" || shot === "catch" || shot === "shop") {
  S.coins = 486; S.totalCaught = 17; S.bestKg = 6.4; S.day = 3; S.phase = 4; S.combo = 3;
  S.unlocked = [true, true, false]; S.gear = { rod: 1, line: 1, lure: 1 };
  S.log = [
    { name: "Emerald Arowana", kg: 2.6, value: 171, rarity: 3, day: 3, phase: "Dusk", spot: "Mangrove Bend" },
    { name: "Silver Barramundi", kg: 5.1, value: 58, rarity: 2, day: 3, phase: "Afternoon", spot: "Mangrove Bend" },
    { name: "Coral Snapper", kg: 1.9, value: 19, rarity: 1, day: 2, phase: "Morning", spot: "Dawn Pier" },
    { name: "Golden Koi", kg: 3.2, value: 128, rarity: 3, day: 2, phase: "Dawn", spot: "Dawn Pier" },
  ];
}
if (shot === "play") {
  S.spot = 1; document.querySelectorAll(".spot").forEach((b) => b.classList.toggle("on", b.dataset.spot === "1"));
  S.mode = "reeling"; S.tension = 0.58; S.progress = 0.55;
  S.fish = { ...SPECIES[7], kg: 2.6, run: 0, runT: 9 };
  S.bobber = { x: 610, y: WATER_Y + 20 };
  say("Emerald Arowana on the line — hold to reel!");
}
if (shot === "catch") {
  S.mode = "caught"; S.msgT = 99;
  S.lastCatch = { ...SPECIES[3], kg: 3.4, value: 152 };
  S.bobber = { x: 420, y: WATER_Y + 16 };
}
if (shot === "shop") { S.spot = 1; showShop(); }
if (shot === "start") { S.mode = "charging"; S.power = 0.72; say("Release to cast toward the deep water!"); }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else { S.t += dt; update(0); }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
