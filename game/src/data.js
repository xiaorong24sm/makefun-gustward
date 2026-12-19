// GUSTWARD content data: 24 sorties, 18 routes/islands, 12 cargo types,
// 96 delivery stamps (24 x clean/fast/gentle/dusk), 6 glider upgrades.

export const ACTS = [
  { id: 1, name: 'Harbor Runs', sorties: [1, 8], blurb: 'Short hops, forgiving wind, learn the gust bargain.' },
  { id: 2, name: 'Volcano Crossings', sorties: [9, 16], blurb: 'Caldera thermals, storm fronts, cargo that hates shaking.' },
  { id: 3, name: 'The Long Dusk', sorties: [17, 24], blurb: 'The sun starts lower. Every gust is a decision.' },
];

// fragility: cargo % lost per second of full turbulence. pay: multiplier.
export const CARGO_TYPES = [
  { id: 'rivets',    name: 'Iron Rivets',      fragility: 0.4, pay: 0.8, note: 'Shakes like a toolbox. Barely notices.' },
  { id: 'letters',   name: 'Sealed Letters',   fragility: 0.7, pay: 1.0, note: 'Paper survives what glass cannot.' },
  { id: 'oranges',   name: 'Harbor Oranges',   fragility: 1.0, pay: 1.1, note: 'Bruises show at the market stall.' },
  { id: 'charts',    name: 'Nautical Charts',  fragility: 0.9, pay: 1.2, note: 'Rolled tight, hates sea spray.' },
  { id: 'honey',     name: 'Cliff Honey Jars', fragility: 1.5, pay: 1.5, note: 'One crack and the bees unionise.' },
  { id: 'lenses',    name: 'Lighthouse Lenses',fragility: 1.9, pay: 1.9, note: 'Ground for a month. Dropped in a second.' },
  { id: 'eggs',      name: 'Gull Eggs, Warm',  fragility: 2.1, pay: 2.0, note: 'Still warm. Keep them that way.' },
  { id: 'violins',   name: 'Two Violins',      fragility: 2.3, pay: 2.2, note: 'The concert starts at sundown.' },
  { id: 'cake',      name: 'Wedding Cake',     fragility: 2.7, pay: 2.6, note: 'Three tiers. Zero second chances.' },
  { id: 'eels',      name: 'Glass Eels',       fragility: 3.1, pay: 3.0, note: 'Transparent, priceless, allergic to gusts.' },
  { id: 'astrolabe', name: 'Brass Astrolabe',  fragility: 1.7, pay: 2.4, note: 'Heavy, precise, dented forever if shaken.' },
  { id: 'seedlings', name: 'Volcano Seedlings',fragility: 2.5, pay: 2.8, note: 'First green on the caldera rim.' },
];

// 18 islands/routes. x,y are atlas-map coordinates (0..100). kind drives art.
export const ISLANDS = [
  { id: 'gull-harbor',   name: 'Gull Harbor',     kind: 'harbor',    x: 8,  y: 74 },
  { id: 'kestrel-key',   name: 'Kestrel Key',     kind: 'key',       x: 26, y: 60 },
  { id: 'windmill-flats',name: 'Windmill Flats',  kind: 'windmill',  x: 20, y: 36 },
  { id: 'lighthouse-teeth', name: 'Lighthouse Teeth', kind: 'lighthouse', x: 38, y: 82 },
  { id: 'cinder-caldera',name: 'Cinder Caldera',  kind: 'volcano',   x: 46, y: 44 },
  { id: 'brine-market',  name: 'Brine Market',    kind: 'harbor',    x: 34, y: 20 },
  { id: 'turtle-shoal',  name: 'Turtle Shoal',    kind: 'shoal',     x: 56, y: 70 },
  { id: 'orchard-steps', name: 'Orchard Steps',   kind: 'terraces',  x: 58, y: 28 },
  { id: 'fog-bell',      name: 'Fog Bell Rock',   kind: 'lighthouse',x: 68, y: 84 },
  { id: 'ash-vineyard',  name: 'Ash Vineyard',    kind: 'terraces',  x: 64, y: 48 },
  { id: 'saffron-port',  name: 'Saffron Port',    kind: 'harbor',    x: 76, y: 62 },
  { id: 'high-perch',    name: 'High Perch',      kind: 'peak',      x: 74, y: 22 },
  { id: 'mirror-lagoon', name: 'Mirror Lagoon',   kind: 'lagoon',    x: 86, y: 78 },
  { id: 'ember-ridge',   name: 'Ember Ridge',     kind: 'volcano',   x: 84, y: 40 },
  { id: 'last-light',    name: 'Last Light Isle', kind: 'lighthouse',x: 93, y: 58 },
  { id: 'pelican-post',  name: 'Pelican Post',    kind: 'key',       x: 14, y: 88 },
  { id: 'salt-pans',     name: 'Salt Pans',       kind: 'shoal',     x: 48, y: 88 },
  { id: 'comet-cliff',   name: 'Comet Cliff',     kind: 'peak',      x: 92, y: 18 },
];

// 24 sorties. wind: crosswind strength. par: seconds. reward: base pay.
export const SORTIES = [
  { n: 1,  name: 'First Post',          from: 'gull-harbor', to: 'kestrel-key',    rings: 5,  wind: 1, cargo: 'letters',   par: 150, reward: 600 },
  { n: 2,  name: 'Orange Weather',      from: 'kestrel-key', to: 'windmill-flats', rings: 6,  wind: 1, cargo: 'oranges',   par: 165, reward: 720 },
  { n: 3,  name: 'Rivet Run',           from: 'gull-harbor', to: 'brine-market',   rings: 6,  wind: 2, cargo: 'rivets',    par: 170, reward: 680 },
  { n: 4,  name: 'Chartreuse Charts',   from: 'brine-market', to: 'orchard-steps', rings: 7,  wind: 2, cargo: 'charts',    par: 180, reward: 840 },
  { n: 5,  name: 'Honey Over Teeth',    from: 'kestrel-key', to: 'lighthouse-teeth', rings: 7, wind: 2, cargo: 'honey',   par: 175, reward: 980 },
  { n: 6,  name: 'Pelican Shift',       from: 'pelican-post', to: 'gull-harbor',   rings: 5,  wind: 1, cargo: 'letters',   par: 140, reward: 640 },
  { n: 7,  name: 'Salt and Speed',      from: 'lighthouse-teeth', to: 'salt-pans', rings: 8,  wind: 3, cargo: 'oranges',   par: 185, reward: 920 },
  { n: 8,  name: 'Harbor Exam',         from: 'windmill-flats', to: 'turtle-shoal', rings: 8, wind: 3, cargo: 'honey',     par: 195, reward: 1150 },
  { n: 9,  name: 'Caldera Post',        from: 'turtle-shoal', to: 'cinder-caldera', rings: 8, wind: 3, cargo: 'charts',    par: 200, reward: 1280 },
  { n: 10, name: 'Lens for the Teeth',  from: 'brine-market', to: 'lighthouse-teeth', rings: 8, wind: 3, cargo: 'lenses', par: 205, reward: 1500 },
  { n: 11, name: 'Warm Eggs, Cold Air', from: 'orchard-steps', to: 'ash-vineyard', rings: 9,  wind: 4, cargo: 'eggs',      par: 210, reward: 1620 },
  { n: 12, name: 'Vineyard Violins',    from: 'ash-vineyard', to: 'saffron-port',  rings: 9,  wind: 4, cargo: 'violins',   par: 215, reward: 1780 },
  { n: 13, name: 'Fog Bell Toll',       from: 'salt-pans',   to: 'fog-bell',       rings: 9,  wind: 4, cargo: 'lenses',    par: 210, reward: 1700 },
  { n: 14, name: 'Seedlings to Ash',    from: 'orchard-steps', to: 'ember-ridge',  rings: 10, wind: 5, cargo: 'seedlings', par: 225, reward: 2100 },
  { n: 15, name: 'Astrolabe Crossing',  from: 'high-perch',  to: 'cinder-caldera', rings: 10, wind: 5, cargo: 'astrolabe', par: 220, reward: 2250 },
  { n: 16, name: 'Volcano Exam',        from: 'cinder-caldera', to: 'saffron-port', rings: 11, wind: 5, cargo: 'cake',     par: 235, reward: 2600 },
  { n: 17, name: 'Cake at Sundown',     from: 'saffron-port', to: 'mirror-lagoon', rings: 10, wind: 5, cargo: 'cake',      par: 225, reward: 2750 },
  { n: 18, name: 'Glass Eel Express',   from: 'mirror-lagoon', to: 'last-light',   rings: 11, wind: 6, cargo: 'eels',      par: 230, reward: 3200 },
  { n: 19, name: 'Perch to Comet',      from: 'high-perch',  to: 'comet-cliff',    rings: 11, wind: 6, cargo: 'astrolabe', par: 235, reward: 3100 },
  { n: 20, name: 'The Long Carry',      from: 'gull-harbor', to: 'saffron-port',   rings: 12, wind: 6, cargo: 'violins',   par: 270, reward: 3400 },
  { n: 21, name: 'Eels Over Ember',     from: 'ember-ridge', to: 'last-light',     rings: 12, wind: 7, cargo: 'eels',      par: 250, reward: 3900 },
  { n: 22, name: 'Last Wedding',        from: 'ash-vineyard', to: 'mirror-lagoon', rings: 12, wind: 7, cargo: 'cake',      par: 255, reward: 4000 },
  { n: 23, name: 'Seedlings, Final',    from: 'comet-cliff', to: 'cinder-caldera', rings: 13, wind: 7, cargo: 'seedlings', par: 260, reward: 4300 },
  { n: 24, name: 'Beat the Dusk',       from: 'gull-harbor', to: 'last-light',     rings: 14, wind: 8, cargo: 'eels',      par: 300, reward: 5200 },
];

export const STAMP_KINDS = [
  { id: 'clean',  name: 'Clean',  icon: 'C', rule: 'Deliver with cargo at 90% or better.' },
  { id: 'fast',   name: 'Fast',   icon: 'F', rule: 'Beat par time by 20 seconds.' },
  { id: 'gentle', name: 'Gentle', icon: 'G', rule: 'Ride no gust column at all.' },
  { id: 'dusk',   name: 'Dusk',   icon: 'D', rule: 'Land with under 15 seconds of light left.' },
];

// 96 stamps: one clean/fast/gentle/dusk per sortie.
export const STAMPS = SORTIES.flatMap((s) => STAMP_KINDS.map((k) => ({
  id: `s${s.n}-${k.id}`, sortie: s.n, kind: k.id, name: `${k.name} · Sortie ${s.n}`, icon: k.icon, rule: k.rule,
})));

export const UPGRADES = [
  { id: 'crate',    name: 'Sturdier Crate',  cost: 900,  effect: 'Cargo damage from gusts reduced 25%.' },
  { id: 'wing',     name: 'Bigger Wing',     cost: 1200, effect: 'Climb 20% faster, stall speed lower.' },
  { id: 'lantern',  name: 'Bow Lantern',     cost: 800,  effect: 'Dusk deadline extended by 20 seconds.' },
  { id: 'rigging',  name: 'Silk Rigging',    cost: 1500, effect: 'Roll response sharper, turbulence halved.' },
  { id: 'compass',  name: 'Brass Compass',   cost: 700,  effect: 'Rings glow through cloud and storm.' },
  { id: 'prop',     name: 'Spare Propeller', cost: 1800, effect: 'Dive-boost 30% stronger, brake-flare gentler.' },
];

export const PRICE_TAGS = {
  ring: '+250',
  gustSpeed: '+38 KM/H',
  gustClimb: '+64 M',
  gustCargo: 'CARGO -12%',
  stormPush: 'PUSH +400',
  stormDivert: 'DIVERT SAFE',
};

export const islandById = (id) => ISLANDS.find((i) => i.id === id);
export const cargoById = (id) => CARGO_TYPES.find((c) => c.id === id);
export const sortieByN = (n) => SORTIES.find((s) => s.n === n);
export const actOf = (n) => ACTS.find((a) => n >= a.sorties[0] && n <= a.sorties[1]);
