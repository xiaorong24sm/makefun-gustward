// GUSTWARD simulation: pure logic, no DOM. Plane state, gust columns with
// priced turbulence, golden rings, the storm-front choice, dusk timer,
// cargo integrity, score ledger, win/loss evaluation, seeded RNG.
import { cargoById, islandById } from './data.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

export const TUNING = {
  cruiseSpeed: 132, minSpeed: 62, maxSpeed: 248,
  gustSpeedGain: 38, gustClimb: 64, gustCargoBase: 12,
  ringBonus: 250, stormPushBonus: 400, stormPushCargo: 20, stormDivertSeconds: 45,
  courseLength: 100, // progress units from strip to strip
};

export function createFlight(sortie, upgrades = [], seed = sortie.n * 7919 + 13) {
  const rng = mulberry32(seed);
  const cargo = cargoById(sortie.cargo);
  const has = (id) => upgrades.includes(id);
  const rings = [];
  for (let i = 0; i < sortie.rings; i++) {
    rings.push({
      at: 8 + (i * 84) / Math.max(1, sortie.rings - 1) + (rng() - 0.5) * 3,
      lane: Math.round((rng() - 0.5) * 4),       // -2..2 lateral
      alt: 300 + Math.round(rng() * 260),        // target altitude band
      state: 'pending',                          // pending|threaded|missed
    });
  }
  const gusts = [];
  const gustCount = 4 + Math.floor(sortie.wind / 2);
  for (let i = 0; i < gustCount; i++) {
    gusts.push({
      at: 12 + rng() * 76, lane: Math.round((rng() - 0.5) * 4),
      strength: 0.8 + rng() * 0.6, ridden: false, damageDealt: 0,
    });
  }
  gusts.sort((a, b) => a.at - b.at);
  return {
    sortie, cargo, rngState: seed,
    from: islandById(sortie.from), to: islandById(sortie.to),
    upgrades: { crate: has('crate'), wing: has('wing'), lantern: has('lantern'),
      rigging: has('rigging'), compass: has('compass'), prop: has('prop') },
    time: 0, duskLeft: sortie.par + 45 + (has('lantern') ? 20 : 0),
    progress: 0, lane: 0, // lateral position, -2.6..2.6
    alt: 412, speed: 148, heading: 87, pitch: 0, roll: 0,
    cargoPct: 100, score: 0, ringsThreaded: 0, gustsRidden: 0,
    rings, gusts,
    storm: { at: 46 + rng() * 10, state: 'ahead', choice: null }, // ahead|offered|resolved
    ledger: [], events: [], damageLog: [],
    status: 'flying', // flying|delivered|wrecked|dusk|sea
    steadyTimer: 0, shake: 0, banner: null,
  };
}

function addLedger(f, label, amount) {
  f.ledger.push({ label, amount: Math.round(amount) });
  f.score += Math.round(amount);
}
function hurtCargo(f, pct, cause) {
  const reduced = pct * (f.upgrades.crate ? 0.75 : 1) * (f.upgrades.rigging && cause === 'gust' ? 0.5 : 1);
  f.cargoPct = clamp(f.cargoPct - reduced, 0, 100);
  f.damageLog.push({ at: f.time, pct: reduced, cause, cargoAfter: f.cargoPct });
  f.shake = Math.min(1, f.shake + reduced / 22);
  if (f.cargoPct <= 0 && f.status === 'flying') finish(f, 'wrecked');
  return reduced;
}
function emit(f, type, data = {}) { f.events.push({ type, at: f.time, ...data }); }

// input: {pitch:-1..1, roll:-1..1, boost:bool, brake:bool}
export function stepFlight(f, input, dt) {
  if (f.status !== 'flying') return f;
  dt = Math.min(dt, 0.05);
  f.time += dt; f.duskLeft -= dt;
  f.steadyTimer = Math.max(0, f.steadyTimer - dt);
  f.shake = Math.max(0, f.shake - dt * 1.6);

  // --- attitude: pitch trades speed for altitude, roll moves lanes ---
  const rollRate = f.upgrades.rigging ? 3.4 : 2.6;
  f.roll = lerp(f.roll, clamp(input.roll, -1, 1) * 0.85, 1 - Math.exp(-rollRate * dt));
  f.pitch = lerp(f.pitch, clamp(input.pitch, -1, 1) * 0.6, 1 - Math.exp(-3 * dt));
  f.lane = clamp(f.lane + f.roll * dt * 2.1, -2.6, 2.6);
  f.heading = (87 + f.roll * 46 + 360) % 360;

  const climbRate = (f.upgrades.wing ? 66 : 55);
  let vertical = f.pitch * climbRate;
  let targetSpeed = TUNING.cruiseSpeed - f.pitch * 58 + f.sortie.wind * 2;
  if (input.boost) { targetSpeed += f.upgrades.prop ? 74 : 56; vertical -= 26; }
  if (input.brake) { targetSpeed -= 48; vertical += 9; }
  f.speed = lerp(f.speed, clamp(targetSpeed, TUNING.minSpeed, TUNING.maxSpeed), 1 - Math.exp(-0.9 * dt));
  f.alt = clamp(f.alt + vertical * dt, 0, 900);

  // --- forward progress scales with speed ---
  f.progress += (f.speed / TUNING.cruiseSpeed) * dt * (TUNING.courseLength / f.sortie.par) * 1.28;

  // --- gust columns: the priced verb ---
  for (const g of f.gusts) {
    if (g.ridden || Math.abs(f.progress - g.at) > 1.6) continue;
    if (Math.abs(f.lane - g.lane) < 0.85 && f.alt > 140 && f.alt < 780) {
      g.ridden = true; f.gustsRidden += 1;
      const gain = Math.round(TUNING.gustSpeedGain * g.strength);
      f.speed = clamp(f.speed + gain, 0, TUNING.maxSpeed + 30);
      f.alt = clamp(f.alt + TUNING.gustClimb * g.strength, 0, 920);
      const raw = TUNING.gustCargoBase * g.strength * (f.cargo.fragility / 2.2);
      const dealt = f.steadyTimer > 0 ? hurtCargo(f, raw * 0.4, 'gust') : hurtCargo(f, raw, 'gust');
      g.damageDealt = dealt;
      addLedger(f, `Gust ${f.gustsRidden} ridden (+${gain} km/h)`, 90 * g.strength);
      f.banner = { text: `GUST +${gain} KM/H`, sub: `CARGO -${Math.round(dealt)}%`, until: f.time + 1.6 };
      emit(f, 'gust', { gain, dealt });
    }
  }

  // --- golden rings ---
  for (const r of f.rings) {
    if (r.state !== 'pending') continue;
    if (Math.abs(f.progress - r.at) < 1.1) {
      if (Math.abs(f.lane - r.lane) < 0.95 && Math.abs(f.alt - r.alt) < 150) {
        r.state = 'threaded'; f.ringsThreaded += 1; f.steadyTimer = 4;
        addLedger(f, `Ring ${f.ringsThreaded} threaded`, TUNING.ringBonus);
        f.banner = { text: 'THREAD THE RING +250', sub: 'Crate steadied · 4s', until: f.time + 1.7 };
        emit(f, 'ring', { count: f.ringsThreaded });
      }
    } else if (f.progress > r.at + 1.4) {
      r.state = 'missed'; emit(f, 'ring-missed', {});
    }
  }

  // --- storm front choice ---
  if (f.storm.state === 'ahead' && f.progress >= f.storm.at - 7) {
    f.storm.state = 'offered'; emit(f, 'storm-offered', {});
  }
  if (f.storm.state === 'offered' && f.progress >= f.storm.at + 4) {
    chooseStorm(f, 'divert'); // silence means the valley
  }

  // --- endings ---
  if (f.alt <= 2 && f.progress < 96) finish(f, 'sea');
  else if (f.duskLeft <= 0) finish(f, 'dusk');
  else if (f.progress >= TUNING.courseLength) {
    if (f.alt > 520 || f.speed > 225) { // overshot the strip: one go-around
      f.progress = 88; f.duskLeft -= 18; emit(f, 'go-around', {});
      f.banner = { text: 'TOO HIGH — GO AROUND', sub: 'Brake-flare with Space', until: f.time + 2 };
    } else finish(f, 'delivered');
  }
  return f;
}

export function chooseStorm(f, choice) {
  if (f.storm.state !== 'offered' && f.storm.state !== 'ahead') return f;
  f.storm.state = 'resolved'; f.storm.choice = choice;
  if (choice === 'push') {
    addLedger(f, 'Storm front pushed through', TUNING.stormPushBonus);
    const dealt = hurtCargo(f, TUNING.stormPushCargo * (f.cargo.fragility / 2.2), 'storm');
    f.duskLeft += TUNING.stormDivertSeconds * 0.6; f.progress += 3;
    f.banner = { text: 'PUSHED THROUGH +400', sub: `CARGO -${Math.round(dealt)}%`, until: f.time + 2 };
    emit(f, 'storm-push', { dealt });
  } else {
    f.duskLeft -= TUNING.stormDivertSeconds; f.progress -= 2;
    f.banner = { text: 'DIVERTED TO VALLEY', sub: 'Cargo safe · dusk -45s', until: f.time + 2 };
    emit(f, 'storm-divert', {});
  }
  return f;
}

function finish(f, status) {
  if (f.status !== 'flying') return;
  f.status = status;
  if (status === 'delivered') {
    const base = f.sortie.reward * f.cargo.pay * 0.62;
    addLedger(f, `Base pay · ${f.cargo.name}`, base);
    addLedger(f, `Cargo condition ${Math.round(f.cargoPct)}%`, f.sortie.reward * (f.cargoPct / 100) * 0.38);
    addLedger(f, `Dusk margin ${Math.max(0, Math.round(f.duskLeft))}s`, Math.max(0, f.duskLeft) * 6);
    if (f.ringsThreaded === f.sortie.rings) addLedger(f, 'Every ring threaded', 500);
  }
  emit(f, 'finished', { status });
}

export function evaluateStamps(f) {
  const got = [];
  if (f.status !== 'delivered') return got;
  if (f.cargoPct >= 90) got.push('clean');
  if (f.time <= f.sortie.par - 20) got.push('fast');
  if (f.gustsRidden === 0) got.push('gentle');
  if (f.duskLeft >= 0 && f.duskLeft < 15) got.push('dusk');
  return got;
}

export function turningPoint(f) {
  if (!f.damageLog.length) return 'No single blow did it — the light simply ran out.';
  const worst = [...f.damageLog].sort((a, b) => b.pct - a.pct)[0];
  const ordinals = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
  if (worst.cause === 'storm') return `The storm push cost ${Math.round(worst.pct)}% cargo in one breath.`;
  const idx = f.damageLog.filter((d) => d.cause === 'gust').indexOf(worst);
  const which = ordinals[Math.max(0, idx)] || 'last';
  return `The ${which} gust cost ${Math.round(worst.pct)}% cargo.`;
}

export function settlement(f) {
  const win = f.status === 'delivered';
  const headlines = {
    delivered: 'DELIVERED', wrecked: 'CARGO WRECKED',
    dusk: 'DUSK FELL', sea: 'INTO THE SEA',
  };
  return {
    win, headline: headlines[f.status] || 'FLIGHT OVER',
    routeLine: `${f.from.name} to ${f.to.name} · Sortie ${f.sortie.n} · ${f.cargo.name}`,
    lines: f.ledger, total: f.score,
    rings: `${f.ringsThreaded} / ${f.sortie.rings}`,
    cargoPct: Math.round(f.cargoPct),
    duskLeft: Math.round(f.duskLeft),
    stamps: evaluateStamps(f),
    turning: win ? null : turningPoint(f),
  };
}

// Frozen, rich state for deterministic screenshots.
export function shotFlight(kind) {
  const sortie = { n: 18, name: 'Glass Eel Express', from: 'mirror-lagoon', to: 'last-light',
    rings: 7, wind: 6, cargo: 'eels', par: 230, reward: 3200 };
  const f = createFlight(sortie, ['crate'], 4242);
  f.progress = kind === 'play' ? 63 : 42;
  f.lane = -0.4; f.alt = 412; f.speed = 186; f.heading = 87; f.roll = -0.52; f.pitch = 0.18;
  f.cargoPct = kind === 'loss' ? 0 : 86;
  f.duskLeft = 161; f.time = 118; f.ringsThreaded = 3; f.gustsRidden = 2; f.score = 1840;
  f.rings.forEach((r, i) => { r.state = i < 3 ? 'threaded' : 'pending'; });
  f.ledger = [
    { label: 'Ring 1 threaded', amount: 250 }, { label: 'Gust 1 ridden (+38 km/h)', amount: 90 },
    { label: 'Ring 2 threaded', amount: 250 }, { label: 'Ring 3 threaded', amount: 250 },
    { label: 'Gust 2 ridden (+41 km/h)', amount: 100 },
  ];
  f.damageLog = [
    { at: 40, pct: 9, cause: 'gust', cargoAfter: 91 },
    { at: 78, pct: 14, cause: 'gust', cargoAfter: 77 },
    { at: 104, pct: 31, cause: 'gust', cargoAfter: 46 },
  ];
  if (kind === 'cover') {
    f.storm.state = 'offered';
    f.banner = { text: 'THREAD THE RING +250', sub: 'Gust ahead: +38 KM/H · CARGO -12%', until: 1e9 };
  }
  if (kind === 'settlement') {
    f.status = 'delivered'; f.cargoPct = 86; f.duskLeft = 74; f.time = 196; f.ringsThreaded = 6;
    f.ledger = [
      { label: 'Base pay · Glass Eels', amount: 1984 },
      { label: 'Rings threaded 6 of 7', amount: 1500 },
      { label: 'Gusts ridden 2 (+79 km/h total)', amount: 190 },
      { label: 'Storm front pushed through', amount: 400 },
      { label: 'Cargo condition 86%', amount: 1046 },
      { label: 'Dusk margin 74s', amount: 444 },
      { label: 'Damage and shaking', amount: -224 },
    ];
    f.score = f.ledger.reduce((s, l) => s + l.amount, 0);
  }
  if (kind === 'loss') {
    f.status = 'wrecked'; f.duskLeft = 58;
    f.ledger = [
      { label: 'Rings threaded 3 of 7', amount: 750 },
      { label: 'Gusts ridden 3 (+117 km/h total)', amount: 280 },
      { label: 'Storm front pushed through', amount: 400 },
      { label: 'Cargo condition 0%', amount: 0 },
      { label: 'Delivery pay forfeited', amount: -1984 },
    ];
    f.score = f.ledger.reduce((s, l) => s + l.amount, 0);
  }
  return f;
}
