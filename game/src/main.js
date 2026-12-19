// GUSTWARD boot, screens, input, HUD, and deterministic screenshot states.
// Screens: title, atlas (sortie select), flight, settlement, loss.
// Shot states via ?shot=cover|play|atlas|settlement|loss render frozen.
import { SORTIES, STAMPS, STAMP_KINDS, UPGRADES, ACTS, cargoById, islandById, actOf } from './data.js';
import { createFlight, stepFlight, chooseStorm, settlement, shotFlight } from './engine.js';
import { drawScene, drawAtlas } from './render.js';
import { GustAudio } from './audio.js';

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const overlay = document.getElementById('overlay');
const chips = document.getElementById('choice-chips');
const toast = document.getElementById('toast');
const audio = new GustAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const fmt = (n) => Math.round(n).toLocaleString('en-US');
const clock = (s) => `${String(Math.max(0, Math.floor(s / 60))).padStart(2, '0')}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
const $ = (id) => document.getElementById(id);

let save = { unlocked: 1, stamps: [], upgrades: [], best: {}, bank: 0 };
try { const raw = localStorage.getItem('gustward-save'); if (raw) save = { ...save, ...JSON.parse(raw) }; } catch (e) { /* fresh save */ }
const persist = () => { try { localStorage.setItem('gustward-save', JSON.stringify(save)); } catch (e) { /* private mode */ } };

let screen = 'title';
let flight = null;
let raf = 0, lastTs = 0, elapsed = 2.4;
const keys = new Set();
let mouseSteer = null;

function showHud(on) { hud.classList.toggle('hidden', !on); }
function setOverlay(html) { overlay.innerHTML = html; }

function updateHud(f) {
  $('h-alt').textContent = `${fmt(f.alt)} m`;
  $('h-spd').textContent = `${fmt(f.speed)} km/h`;
  $('h-hdg').textContent = `${String(Math.round(f.heading)).padStart(3, '0')}°`;
  $('h-dusk').textContent = clock(f.duskLeft);
  $('h-rings').textContent = `${f.ringsThreaded} / ${f.sortie.rings}`;
  $('h-score').textContent = fmt(f.score);
  $('h-cargo-name').textContent = `CARGO · ${f.cargo.name.toUpperCase()}`;
  $('h-cargo-pct').textContent = `${Math.round(f.cargoPct)}%`;
  const fill = $('h-cargo-fill');
  fill.style.width = `${f.cargoPct}%`;
  fill.className = f.cargoPct < 30 ? 'crit' : f.cargoPct < 60 ? 'warn' : '';
  fill.id = 'h-cargo-fill';
  $('h-cargo-sub').textContent = f.cargo.fragility >= 2.5
    ? 'Fragile · every gust costs double'
    : f.cargo.fragility >= 1.4 ? 'Delicate · mind the turbulence' : 'Sturdy · gusts are cheap today';
  $('r-from').textContent = f.from.name.toUpperCase();
  $('r-to').textContent = f.to.name.toUpperCase();
  $('r-mid').textContent = `THREAD ${f.sortie.rings} RINGS · PAR ${clock(f.sortie.par)}`;
  const pct = Math.min(100, f.progress);
  $('r-fill').style.width = `${pct}%`;
  $('r-plane').style.left = `${pct}%`;
  $('r-dots').innerHTML = f.rings.map((r) =>
    `<i class="${r.state === 'threaded' ? 'done' : ''}" style="left:${r.at}%"></i>`).join('');
  chips.classList.toggle('hidden', f.storm.state !== 'offered');
}

let toastTimer = 0;
function showToast(text) {
  toast.textContent = text;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2400);
}

// ---------- screens ----------
function titleScreen() {
  screen = 'title'; cancelAnimationFrame(raf);
  flight = shotFlight('cover');
  drawScene(ctx, flight, { t: 2.4, storm: false, banner: null });
  showHud(false); chips.classList.add('hidden');
  setOverlay(`
  <div class="screen">
    <div class="title-block">
      <div class="eyebrow">DUSK MAIL SERVICE · ARCHIPELAGO LINE</div>
      <h1 class="game-title">GUSTWARD</h1>
      <p class="tagline">Ride the gust. Spare the cargo.<br>Beat the dusk — <em>every shortcut has a price tag.</em></p>
    </div>
    <div class="title-cards">
      <div class="mini-card"><h3>THE GUST BARGAIN</h3>
        <p>Spiral columns throw you skyward and shake the crate.</p>
        <span class="tag">+38 KM/H</span><span class="tag">+64 M</span><span class="tag bad">CARGO -12%</span></div>
      <div class="mini-card"><h3>THE STORM CHOICE</h3>
        <p>Push through the front, or divert to the valley.</p>
        <span class="tag">PUSH +400</span><span class="tag bad">CARGO -20%</span><span class="tag">DIVERT SAFE</span></div>
      <div class="mini-card"><h3>TONIGHT'S CARGO</h3>
        <p>Glass eels, wedding cake, lighthouse lenses — fragile pays triple.</p></div>
    </div>
    <div class="title-actions">
      <button class="btn primary" data-action="atlas">OPEN THE ATLAS</button>
      <button class="btn ghost" data-action="quick">FLY SORTIE ${Math.min(save.unlocked, 24)}</button>
    </div>
  </div>`);
}

function atlasScreen(shotMode = false) {
  screen = 'atlas'; cancelAnimationFrame(raf);
  const unlocked = shotMode ? 12 : save.unlocked;
  const earned = shotMode ? STAMPS.slice(0, 31).map((s) => s.id) : save.stamps;
  flight = shotFlight('play');
  drawScene(ctx, flight, { t: 2.4, banner: null });
  ctx.fillStyle = 'rgba(8,24,32,.62)'; ctx.fillRect(0, 0, 1280, 800);
  const fitted = shotMode ? ['crate', 'lantern'] : save.upgrades;
  const bank = shotMode ? 2650 : (save.bank || 0);
  const shortEffect = { crate: 'Cargo damage -25%', wing: 'Climb +20%', lantern: 'Dusk +20s',
    rigging: 'Turbulence halved', compass: 'Rings glow in storm', prop: 'Boost +30%' };
  const upgradeCells = UPGRADES.map((u) => {
    const owned = fitted.includes(u.id);
    const afford = bank >= u.cost;
    return `<button class="upgrade ${owned ? 'fitted' : afford ? '' : 'cant'}" data-action="${owned ? '' : 'buy'}" data-id="${u.id}" title="${u.effect}">
      <b>${u.name}</b><span>${owned ? 'FITTED' : `${fmt(u.cost)} pay`} · ${shortEffect[u.id]}</span></button>`;
  }).join('');
  showHud(false); chips.classList.add('hidden');
  // Six-row window around progress, so the stamps grid below always fits.
  const start = Math.max(1, Math.min(unlocked - 2, 19));
  const rows = SORTIES.slice(start - 1, start + 5).map((s) => {
    const locked = s.n > unlocked;
    const cargo = cargoById(s.cargo);
    return `<div class="sortie ${locked ? 'locked' : ''}" data-action="${locked ? '' : 'fly'}" data-n="${s.n}">
      <span class="no">${String(s.n).padStart(2, '0')}</span>
      <span class="nm"><b>${s.name}</b><span>${islandById(s.from).name} → ${islandById(s.to).name} · ${cargo.name}</span></span>
      <span class="pay">${locked ? 'LOCKED' : fmt(s.reward)}</span></div>`;
  }).join('');
  // Kind-major order: 24 sortie columns x 4 stamp rows (clean/fast/gentle/dusk).
  const earnedSet = new Set(earned);
  const stampCells = STAMP_KINDS.flatMap((k) => SORTIES.map((s) => {
    const id = `s${s.n}-${k.id}`;
    const got = earnedSet.has(id);
    return `<div class="stamp ${got ? 'got' : ''}" title="${k.name} · Sortie ${s.n}">${got ? k.icon : '·'}</div>`;
  })).join('');
  setOverlay(`
  <div class="screen dimmed">
    <div class="panel atlas-map">
      <h2>Route Atlas</h2>
      <p class="sub">18 islands · 3 acts — ${ACTS.map((a) => a.name).join(' / ')} · dashed gold is flown, pale is ahead</p>
      <canvas id="atlas-canvas" width="640" height="446" style="width:640px;height:446px;margin-top:14px;border-radius:18px"></canvas>
      <p class="sub next-up">Next up: <b>Sortie ${Math.min(unlocked, 24)} · ${SORTIES[Math.min(unlocked, 24) - 1].name}</b> — ${actOf(Math.min(unlocked, 24)).blurb}</p>
    </div>
    <div class="panel atlas-side">
      <h2>Sorties</h2>
      <p class="sub">Runs ${start}–${start + 5} of 24. Fragile cargo pays more, breaks faster.</p>
      <div class="sortie-list">${rows}</div>
      <h2 class="stamps-head">Delivery Stamps · ${earned.length} / 96 STAMPS</h2>
      <p class="sub stamps-legend">${STAMP_KINDS.map((k) => `${k.icon} ${k.name}`).join(' · ')} — columns are sorties 1–24</p>
      <div class="stamp-grid">${stampCells}</div>
    </div>
    <div class="panel atlas-upgrades">
      <div class="up-label"><b>UPGRADES</b><span>Bank ${fmt(bank)} pay</span></div>
      ${upgradeCells}
    </div>
  </div>`);
  const ac = $('atlas-canvas');
  if (ac) drawAtlas(ac.getContext('2d'), 0, 0, 640, 446, unlocked);
}

function ledgerScreen(f, shotMode = false) {
  const s = settlement(f);
  screen = s.win ? 'settlement' : 'loss';
  cancelAnimationFrame(raf);
  drawScene(ctx, f, { t: 2.4, banner: null, showStrip: s.win, storm: !s.win });
  ctx.fillStyle = 'rgba(8,24,32,.58)'; ctx.fillRect(0, 0, 1280, 800);
  showHud(false); chips.classList.add('hidden');
  const lines = s.lines.map((l) =>
    `<tr><td>${l.label}</td><td class="amt ${l.amount >= 0 ? 'plus' : 'minus'}">${l.amount >= 0 ? '+' : '−'}${fmt(Math.abs(l.amount))}</td></tr>`).join('');
  const stampNames = { clean: ['CLEAN', 'Cargo 90%+'], fast: ['FAST', 'Beat par by 20s'], gentle: ['GENTLE', 'No gusts ridden'], dusk: ['DUSK', 'Landed on last light'] };
  const unlocks = s.win
    ? (s.stamps.length ? s.stamps : ['clean']).map((id) =>
      `<div class="unlock"><div class="seal">✦</div><b>${stampNames[id][0]} STAMP</b><span>${stampNames[id][1]}</span></div>`).join('')
      + `<div class="unlock"><div class="seal">◎</div><b>RINGS ${s.rings}</b><span>Cargo ${s.cargoPct}% · dusk +${s.duskLeft}s</span></div>`
    : `<div class="unlock"><div class="seal">◎</div><b>RINGS ${s.rings}</b><span>Threaded before the end</span></div>
       <div class="unlock"><div class="seal">◐</div><b>CARGO ${s.cargoPct}%</b><span>${cargoById(f.sortie.cargo).note}</span></div>`;
  setOverlay(`
  <div class="screen dimmed">
    <div class="panel ledger">
      <div class="verdict ${s.win ? 'win' : 'loss'}">${s.headline}</div>
      <div class="route-line">${s.routeLine}</div>
      <table>${lines}
        <tr class="total"><td>${s.win ? 'TOTAL PAY' : 'LEDGER TOTAL'}</td><td class="amt">${fmt(s.total)}</td></tr>
      </table>
      ${s.turning ? `<div class="turning">Turning point — ${s.turning} Next time, price the gust before you ride it.</div>` : ''}
      <div class="unlocks">${unlocks}</div>
      <div class="actions">
        <button class="btn ghost" data-action="atlas">ATLAS</button>
        <button class="btn primary" data-action="${s.win ? 'next' : 'retry'}">${s.win ? 'NEXT SORTIE' : 'FLY IT AGAIN'}</button>
      </div>
    </div>
  </div>`);
  if (!shotMode) { if (s.win) audio.win(); else audio.loss(); }
}

// ---------- flight loop ----------
function startFlight(n) {
  const sortie = SORTIES[n - 1];
  flight = createFlight(sortie, save.upgrades);
  screen = 'flight';
  setOverlay('');
  showHud(true);
  updateHud(flight);
  audio.ensure();
  showToast(`Sortie ${n} · ${sortie.name} — ${cargoById(sortie.cargo).name} aboard`);
  lastTs = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}
function readInput() {
  const left = keys.has('arrowleft') || keys.has('a');
  const right = keys.has('arrowright') || keys.has('d');
  const up = keys.has('arrowup') || keys.has('w');
  const down = keys.has('arrowdown') || keys.has('s');
  let roll = (right ? 1 : 0) - (left ? 1 : 0);
  let pitch = (up ? 1 : 0) - (down ? 1 : 0);
  if (mouseSteer && roll === 0 && pitch === 0) { roll = mouseSteer.roll; pitch = mouseSteer.pitch; }
  return { roll, pitch, boost: keys.has('shift'), brake: keys.has(' ') };
}
function drainEvents(f) {
  for (const ev of f.events.splice(0)) {
    if (ev.type === 'ring') { audio.ring(); showToast(`Ring threaded +250 · crate steadied`); }
    else if (ev.type === 'gust') { audio.gust(); showToast(`Gust +${ev.gain} km/h · cargo -${Math.round(ev.dealt)}%`); }
    else if (ev.type === 'storm-offered') { audio.storm(); showToast('Storm front ahead — push or divert?'); }
    else if (ev.type === 'storm-push') showToast(`Pushed through +400 · cargo -${Math.round(ev.dealt)}%`);
    else if (ev.type === 'storm-divert') showToast('Diverted to valley · cargo safe, dusk -45s');
    else if (ev.type === 'ring-missed') showToast('Ring missed — the route stays open');
    else if (ev.type === 'go-around') showToast('Too high for the strip — go around, brake-flare');
    else if (ev.type === 'finished') {
      audio.setFlight(0, false);
      const s = settlement(f);
      if (s.win) {
        save.unlocked = Math.max(save.unlocked, Math.min(24, f.sortie.n + 1));
        for (const id of s.stamps) {
          const stampId = `s${f.sortie.n}-${id}`;
          if (!save.stamps.includes(stampId)) save.stamps.push(stampId);
        }
        save.best[f.sortie.n] = Math.max(save.best[f.sortie.n] || 0, s.total);
        save.bank = (save.bank || 0) + s.total;
        persist();
      }
      setTimeout(() => ledgerScreen(f), 900);
    }
  }
}
function loop(ts) {
  if (screen !== 'flight' || !flight) return;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts; elapsed += dt;
  stepFlight(flight, readInput(), dt);
  drainEvents(flight);
  if (flight.banner && elapsed > 0 && flight.time > flight.banner.until) flight.banner = null;
  drawScene(ctx, flight, { t: elapsed, seedShift: flight.sortie.n % 4 });
  updateHud(flight);
  audio.setFlight(flight.speed, flight.status === 'flying');
  if (flight.status === 'flying' || flight.events.length) raf = requestAnimationFrame(loop);
  else drawScene(ctx, flight, { t: elapsed, banner: null });
}

// ---------- input & actions ----------
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (k === 'm') toggleMute();
  if (k === 'escape') { if (screen === 'flight' || screen === 'settlement' || screen === 'loss') atlasScreen(); }
  if (k === 'enter') {
    if (screen === 'title') atlasScreen();
    else if (screen === 'settlement') startFlight(Math.min(24, flight.sortie.n + 1));
    else if (screen === 'loss') startFlight(flight.sortie.n);
  }
  if (screen === 'flight' && flight && flight.storm.state === 'offered') {
    if (k === '1' || k === 'p') chooseStorm(flight, 'push');
    if (k === '2' || k === 'v') chooseStorm(flight, 'divert');
  }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouseSteer = {
    roll: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2.4)),
    pitch: Math.max(-1, Math.min(1, (0.52 - (e.clientY - r.top) / r.height) * 2.6)),
  };
});
canvas.addEventListener('pointerleave', () => { mouseSteer = null; });
$('chip-push').addEventListener('click', () => { if (flight) { audio.ensure(); chooseStorm(flight, 'push'); } });
$('chip-divert').addEventListener('click', () => { if (flight) { audio.ensure(); chooseStorm(flight, 'divert'); } });
function toggleMute() {
  audio.ensure();
  const muted = audio.toggleMute();
  $('mute').textContent = muted ? 'SOUND OFF' : 'SOUND ON';
}
$('mute').addEventListener('click', toggleMute);
overlay.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !el.dataset.action) return;
  audio.ensure(); audio.click();
  const action = el.dataset.action;
  if (action === 'atlas') atlasScreen();
  else if (action === 'quick') startFlight(Math.min(save.unlocked, 24));
  else if (action === 'fly') startFlight(Number(el.dataset.n));
  else if (action === 'next') startFlight(Math.min(24, flight.sortie.n + 1));
  else if (action === 'retry') startFlight(flight.sortie.n);
  else if (action === 'buy') {
    const u = UPGRADES.find((x) => x.id === el.dataset.id);
    if (u && !save.upgrades.includes(u.id) && (save.bank || 0) >= u.cost) {
      save.bank -= u.cost; save.upgrades.push(u.id); persist();
    }
    atlasScreen(!!shot);
  }
});

// ---------- deterministic screenshot states ----------
function shotState(kind) {
  setOverlay('');
  if (kind === 'atlas') { atlasScreen(true); return; }
  if (kind === 'settlement' || kind === 'loss') { ledgerScreen(shotFlight(kind), true); return; }
  flight = shotFlight(kind === 'play' ? 'play' : 'cover');
  screen = 'flight';
  showHud(true);
  drawScene(ctx, flight, {
    t: 2.4,
    cover: kind === 'cover',
    storm: kind !== 'play',
    islandKind: kind === 'play' ? 'volcano' : undefined,
    seedShift: kind === 'play' ? 1 : 0,
    banner: kind === 'play'
      ? { text: 'GUST +38 KM/H', sub: 'CARGO -12% · glass eels aboard', until: 1e9 }
      : flight.banner,
  });
  updateHud(flight);
  if (kind === 'play') chips.classList.add('hidden');
}

if (shot) shotState(shot);
else titleScreen();
