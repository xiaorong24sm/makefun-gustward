// GUSTWARD canvas renderer: pseudo-3D chase view at dusk.
// Gradient sky, sinking sun, parallax islands (volcano, lighthouse, harbor,
// windmills), sea light path, gust spirals with price tags, golden rings,
// storm wall, and the glider large in frame. HUD lives in the DOM.
import { ISLANDS, SORTIES } from './data.js';

const W = 1280, H = 800, HORIZON = 468;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function tag(ctx, x, y, text, fill, ink = '#fff8ec', size = 21) {
  ctx.font = `900 ${size}px "Avenir Next","Segoe UI",system-ui,sans-serif`;
  const w = ctx.measureText(text).width + 30;
  ctx.save();
  ctx.shadowColor = 'rgba(40,10,0,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rr(ctx, x - w / 2, y - size * 0.95, w, size * 1.72, 11);
  ctx.fillStyle = fill; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,246,230,.9)'; ctx.stroke();
  ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
  return w;
}

function drawSky(ctx, duskFrac, t) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
  g.addColorStop(0, '#274b6d'); g.addColorStop(0.34, '#7a5a8c');
  g.addColorStop(0.62, '#e2703a'); g.addColorStop(0.86, '#ffb347'); g.addColorStop(1, '#ffd98a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON + 42);
  // early stars up top
  ctx.fillStyle = 'rgba(255,250,230,.85)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173.3) % W, y = (i * 61.7) % 190;
    ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 14;
    ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
  // sun sinks as dusk runs out; duskFrac 1 = full light, 0 = gone
  const sunX = 880, sunY = 150 + (1 - clamp(duskFrac, 0, 1)) * 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 330);
  glow.addColorStop(0, 'rgba(255,224,150,.95)'); glow.addColorStop(0.25, 'rgba(255,170,80,.55)');
  glow.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 340, sunY - 340, 680, 680);
  ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9b0'; ctx.fill();
  ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,150,70,.35)';
  ctx.fillRect(sunX - 62, sunY + 18, 124, 7); ctx.fillRect(sunX - 62, sunY + 36, 124, 10);
  return { sunX, sunY };
}

function cloud(ctx, x, y, s, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 46], [42, 8, 36], [-44, 10, 34], [14, -16, 34], [-16, -12, 28]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function birds(ctx, t, count = 9) {
  ctx.strokeStyle = 'rgba(24,38,52,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = ((i * 149 + t * (14 + i * 2)) % (W + 160)) - 80;
    const y = 120 + ((i * 53) % 170) + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 9 + i * 1.7) * 7, s = 11 + (i % 3) * 3;
    ctx.beginPath();
    ctx.moveTo(x - s, y + flap); ctx.quadraticCurveTo(x - s * 0.3, y - 5, x, y);
    ctx.quadraticCurveTo(x + s * 0.3, y - 5, x + s, y + flap);
    ctx.stroke();
  }
}

// --- island silhouettes -------------------------------------------------
function volcano(ctx, x, base, s, dark) {
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(x - 190 * s, base); ctx.lineTo(x - 52 * s, base - 168 * s);
  ctx.lineTo(x - 18 * s, base - 182 * s); ctx.lineTo(x + 22 * s, base - 182 * s);
  ctx.lineTo(x + 58 * s, base - 160 * s); ctx.lineTo(x + 200 * s, base); ctx.closePath(); ctx.fill();
  // lava seam + crater glow
  ctx.strokeStyle = '#ff7a3d'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 2 * s, base - 176 * s);
  ctx.quadraticCurveTo(x + 26 * s, base - 110 * s, x + 12 * s, base - 46 * s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 2 * s, base - 180 * s, 24 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffb347'; ctx.fill();
  // smoke puffs
  cloud(ctx, x + 16 * s, base - 216 * s, 0.55 * s, '#5b4a63', 0.75);
  cloud(ctx, x + 58 * s, base - 246 * s, 0.42 * s, '#6d5878', 0.6);
}
function lighthouse(ctx, x, base, s, dark, t) {
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.moveTo(x - 120 * s, base); ctx.quadraticCurveTo(x, base - 66 * s, x + 130 * s, base); ctx.closePath(); ctx.fill();
  const tx = x, ty = base - 52 * s;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f4ead8' : '#d94f30';
    const w0 = (30 - i * 3.4) * s, w1 = (30 - (i + 1) * 3.4) * s, y0 = ty - i * 42 * s;
    ctx.beginPath(); ctx.moveTo(tx - w0 / 2, y0); ctx.lineTo(tx + w0 / 2, y0);
    ctx.lineTo(tx + w1 / 2, y0 - 42 * s); ctx.lineTo(tx - w1 / 2, y0 - 42 * s); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#22303c'; ctx.fillRect(tx - 15 * s, ty - 196 * s, 30 * s, 26 * s);
  ctx.beginPath(); ctx.moveTo(tx - 19 * s, ty - 196 * s); ctx.lineTo(tx, ty - 222 * s); ctx.lineTo(tx + 19 * s, ty - 196 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(tx, ty - 183 * s, 9 * s, 0, Math.PI * 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  // rotating beam
  const a = Math.sin(t * 0.7) * 0.5 - 0.12;
  const bg = ctx.createLinearGradient(tx, ty - 183 * s, tx + Math.cos(a) * 340 * s, ty - 183 * s + Math.sin(a) * 340 * s);
  bg.addColorStop(0, 'rgba(255,233,168,.5)'); bg.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(tx, ty - 183 * s);
  ctx.lineTo(tx + Math.cos(a - 0.09) * 350 * s, ty - 183 * s + Math.sin(a - 0.09) * 350 * s);
  ctx.lineTo(tx + Math.cos(a + 0.09) * 350 * s, ty - 183 * s + Math.sin(a + 0.09) * 350 * s);
  ctx.closePath(); ctx.fill();
}
function harbor(ctx, x, base, s, dark) {
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.moveTo(x - 220 * s, base); ctx.quadraticCurveTo(x - 60 * s, base - 84 * s, x + 90 * s, base - 58 * s);
  ctx.quadraticCurveTo(x + 190 * s, base - 40 * s, x + 235 * s, base); ctx.closePath(); ctx.fill();
  // lit houses
  for (let i = 0; i < 11; i++) {
    const hx = x + (-160 + i * 31 + ((i * 29) % 13)) * s;
    const hy = base - (26 + ((i * 41) % 44)) * s, hw = 24 * s, hh = (20 + (i % 3) * 7) * s;
    ctx.fillStyle = i % 3 ? '#2c4453' : '#3d5468'; ctx.fillRect(hx, hy - hh, hw, hh);
    ctx.fillStyle = '#8c3b2a'; ctx.beginPath();
    ctx.moveTo(hx - 3 * s, hy - hh); ctx.lineTo(hx + hw / 2, hy - hh - 11 * s); ctx.lineTo(hx + hw + 3 * s, hy - hh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(hx + 5 * s, hy - hh + 7 * s, 5 * s, 6 * s);
    ctx.fillRect(hx + 14 * s, hy - hh + 12 * s, 5 * s, 6 * s);
  }
  // masts + sails
  ctx.strokeStyle = '#1c2f3a'; ctx.lineWidth = 3 * s;
  for (const mx of [-120, -40, 60, 150]) {
    ctx.beginPath(); ctx.moveTo(x + mx * s, base - 6 * s); ctx.lineTo(x + mx * s, base - 92 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,243,217,.92)'; ctx.beginPath();
    ctx.moveTo(x + mx * s, base - 90 * s); ctx.lineTo(x + (mx + 30) * s, base - 14 * s); ctx.lineTo(x + mx * s, base - 14 * s); ctx.closePath(); ctx.fill();
  }
}
function windmills(ctx, x, base, s, dark, t) {
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.moveTo(x - 240 * s, base); ctx.quadraticCurveTo(x, base - 96 * s, x + 250 * s, base); ctx.closePath(); ctx.fill();
  for (const [mx, ms] of [[-130, 0.8], [-10, 1.1], [120, 0.9]]) {
    const bx = x + mx * s, by = base - 46 * s, hgt = 96 * s * ms;
    ctx.fillStyle = '#e8dcc4';
    ctx.beginPath(); ctx.moveTo(bx - 13 * s * ms, by); ctx.lineTo(bx + 13 * s * ms, by);
    ctx.lineTo(bx + 7 * s * ms, by - hgt); ctx.lineTo(bx - 7 * s * ms, by - hgt); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(bx, by - hgt); ctx.rotate(t * 1.4 + mx);
    ctx.fillStyle = 'rgba(255,246,230,.95)';
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9 * s * ms, -52 * s * ms); ctx.lineTo(-3 * s * ms, -52 * s * ms); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(bx, by - hgt, 5 * s, 0, Math.PI * 2); ctx.fillStyle = '#8c3b2a'; ctx.fill();
  }
}
function terraces(ctx, x, base, s, dark) {
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = ['#2e5d4b', '#37755a', '#2e5d4b', '#41876a', '#2a5342'][i];
    const w = (430 - i * 66) * s, y = base - i * 26 * s;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 30 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - w / 2, y - 2, w, 4);
  }
  ctx.fillStyle = dark;
  for (let i = 0; i < 7; i++) { // palm silhouettes
    const px = x + (-170 + i * 56) * s, py = base - (30 + (i % 3) * 34) * s;
    ctx.fillRect(px - 2 * s, py - 44 * s, 4 * s, 44 * s);
    ctx.strokeStyle = dark; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    for (let f = -2; f <= 2; f++) {
      ctx.beginPath(); ctx.moveTo(px, py - 44 * s);
      ctx.quadraticCurveTo(px + f * 16 * s, py - 62 * s, px + f * 26 * s, py - 48 * s); ctx.stroke();
    }
  }
}

function drawSea(ctx, sunX, t, speed) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, '#e8875a'); g.addColorStop(0.18, '#2a7d8c');
  g.addColorStop(0.55, '#0f5568'); g.addColorStop(1, '#0a3d4d');
  ctx.fillStyle = g; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // sun light path: glittering trapezoid
  for (let i = 0; i < 90; i++) {
    const y = HORIZON + 8 + ((i * 37.7 + t * (30 + speed * 0.35)) % (H - HORIZON - 20));
    const spread = 26 + (y - HORIZON) * 0.55;
    const x = sunX + Math.sin(i * 12.9898) * spread;
    const len = 14 + ((i * 29) % 46) * (0.4 + (y - HORIZON) / 300);
    ctx.fillStyle = `rgba(255,${190 + (i % 4) * 14},110,${0.28 + ((i * 13) % 10) / 18})`;
    rr(ctx, x - len / 2, y, len, 3.4, 2); ctx.fill();
  }
  // whitecaps racing past (speed feel)
  ctx.strokeStyle = 'rgba(230,250,246,.5)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const y = HORIZON + 26 + ((i * 53.3 + t * (60 + speed * 0.9)) % (H - HORIZON - 40));
    const x = (i * 211.7 + Math.sin(i * 7.3) * 90) % W;
    const len = 16 + (y - HORIZON) * 0.16;
    ctx.globalAlpha = 0.16 + (y - HORIZON) / 420;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function gustColumn(ctx, x, topY, baseY, t, scale, withTags) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, baseY, x, topY);
  grad.addColorStop(0, 'rgba(190,255,235,.10)'); grad.addColorStop(0.6, 'rgba(170,240,255,.30)');
  grad.addColorStop(1, 'rgba(255,240,200,.42)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 62 * scale, baseY);
  ctx.quadraticCurveTo(x - 40 * scale, (topY + baseY) / 2, x - 26 * scale, topY);
  ctx.lineTo(x + 26 * scale, topY);
  ctx.quadraticCurveTo(x + 40 * scale, (topY + baseY) / 2, x + 62 * scale, baseY);
  ctx.closePath(); ctx.fill();
  // spiral ribbons
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = k === 1 ? 'rgba(255,233,168,.95)' : 'rgba(190,255,235,.85)';
    ctx.lineWidth = 4.5 * scale; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 44; i++) {
      const p = i / 44, y = baseY - p * (baseY - topY);
      const rad = (58 - p * 30) * scale;
      const px = x + Math.sin(p * Math.PI * 5.2 + t * 3.4 + k * 2.1) * rad;
      if (i === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    }
    ctx.stroke();
  }
  // rising motes + sea foam ring
  ctx.fillStyle = 'rgba(255,246,220,.9)';
  for (let i = 0; i < 14; i++) {
    const p = ((i / 14) + t * 0.22) % 1;
    const px = x + Math.sin(p * 12 + i * 2.4) * 44 * scale;
    ctx.globalAlpha = 0.25 + p * 0.65;
    ctx.beginPath(); ctx.arc(px, baseY - p * (baseY - topY), 3.2 * scale, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(240,255,250,.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, baseY + 4, 74 * scale, 13 * scale, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (withTags) {
    tag(ctx, x + 118 * scale, topY + 66, '+38 KM/H', '#0f7a5c');
    tag(ctx, x + 118 * scale, topY + 122, 'CARGO -12%', '#c22f42');
    tag(ctx, x - 104 * scale, topY + 94, '+64 M', '#b96a12');
  }
}

function ring(ctx, x, y, r, t, label) {
  ctx.save();
  const pulse = 1 + Math.sin(t * 3.2) * 0.025;
  ctx.shadowColor = 'rgba(255,190,60,.9)'; ctx.shadowBlur = 26;
  ctx.lineWidth = r * 0.13;
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(1, '#ff8a3d');
  ctx.strokeStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r * pulse, r * 0.94 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,250,230,.95)';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.9 * pulse, r * 0.85 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  // pennants around the rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.25;
    const px = x + Math.cos(a) * r * 1.04, py = y + Math.sin(a) * r * 0.98;
    ctx.fillStyle = i % 2 ? '#ff6b4a' : '#fff3d9';
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * 22, py + Math.sin(a) * 22 + 6);
    ctx.lineTo(px - Math.sin(a) * 12, py + Math.cos(a) * 12); ctx.closePath(); ctx.fill();
  }
  // sparkles
  ctx.fillStyle = '#fff8e0';
  for (let i = 0; i < 6; i++) {
    const a = t * 1.6 + i * 1.05, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.94;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a);
    ctx.fillRect(-7, -1.6, 14, 3.2); ctx.fillRect(-1.6, -7, 3.2, 14); ctx.restore();
  }
  ctx.restore();
  if (label) tag(ctx, x, y - r - 34, label, '#b96a12', '#fff8ec', 23);
}

function stormWall(ctx, t) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 430, 0);
  g.addColorStop(0, 'rgba(28,34,58,.96)'); g.addColorStop(0.72, 'rgba(52,52,84,.88)');
  g.addColorStop(1, 'rgba(80,70,100,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 440, HORIZON + 90);
  for (let i = 0; i < 16; i++) {
    const x = 30 + ((i * 97) % 300), y = 60 + ((i * 71) % 330);
    cloud(ctx, x, y, 1.15 - (x / 600), i % 3 ? '#33395c' : '#454a72', 0.92);
  }
  // rain streaks
  ctx.strokeStyle = 'rgba(190,220,255,.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 52; i++) {
    const x = (i * 61.3 + t * 130) % 400;
    const y = (i * 89.7 + t * 420) % (HORIZON + 60);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 30); ctx.stroke();
  }
  // lightning
  if (Math.sin(t * 2.7) > 0.86) {
    ctx.strokeStyle = '#fff3a8'; ctx.lineWidth = 4; ctx.shadowColor = '#ffe97a'; ctx.shadowBlur = 18;
    ctx.beginPath(); let x = 210, y = 130; ctx.moveTo(x, y);
    for (const [dx, dy] of [[-26, 62], [18, 8], [-34, 78], [14, 6], [-22, 70]]) { x += dx; y += dy; ctx.lineTo(x, y); }
    ctx.stroke(); ctx.shadowBlur = 0;
  }
  ctx.restore();
  tag(ctx, 178, 84, 'STORM FRONT', '#2c3157', '#ffe9a8', 22);
}

function glider(ctx, x, y, roll, pitch, t, cargoPct) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(roll * 0.55); ctx.scale(1, 1 - pitch * 0.16);
  // speed streaks
  ctx.strokeStyle = 'rgba(255,250,235,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const sy = -70 + i * 26, sx = (i % 2 ? 300 : -330) + Math.sin(t * 22 + i * 3) * 14;
    ctx.globalAlpha = 0.25 + (i % 3) * 0.18;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (i % 2 ? 74 : -74), sy); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // tail
  ctx.fillStyle = '#c94f2e';
  ctx.beginPath(); ctx.moveTo(-16, 66); ctx.lineTo(-96, 118); ctx.lineTo(-70, 132); ctx.lineTo(-8, 96); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, 66); ctx.lineTo(96, 118); ctx.lineTo(70, 132); ctx.lineTo(8, 96); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-7, 60); ctx.lineTo(0, -6); ctx.lineTo(9, 60); ctx.lineTo(4, 104); ctx.lineTo(-5, 104); ctx.closePath();
  ctx.fillStyle = '#e2703a'; ctx.fill();
  // main wings, coral over cream, slight dihedral
  const wing = (dir) => {
    const g = ctx.createLinearGradient(0, 0, dir * 300, 60);
    g.addColorStop(0, '#ff8a5c'); g.addColorStop(0.7, '#ff6b4a'); g.addColorStop(1, '#e04a30');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(dir * 18, -6); ctx.lineTo(dir * 292, 44); ctx.quadraticCurveTo(dir * 312, 50, dir * 300, 66);
    ctx.lineTo(dir * 34, 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,217,.95)'; ctx.beginPath();
    ctx.moveTo(dir * 210, 30); ctx.lineTo(dir * 292, 44); ctx.quadraticCurveTo(dir * 312, 50, dir * 300, 66);
    ctx.lineTo(dir * 222, 52); ctx.closePath(); ctx.fill();
    // rib lines + roundel
    ctx.strokeStyle = 'rgba(140,50,25,.5)'; ctx.lineWidth = 2.4;
    for (const fx of [70, 120, 170]) {
      ctx.beginPath(); ctx.moveTo(dir * fx, 2 + fx * 0.13); ctx.lineTo(dir * (fx + 12), 50); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(dir * 150, 30, 21, 12, dir * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3d9'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(dir * 150, 30, 11, 6.4, dir * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#0f7a5c'; ctx.fill();
  };
  wing(-1); wing(1);
  // fuselage
  const fg = ctx.createLinearGradient(-34, 0, 34, 0);
  fg.addColorStop(0, '#d9c9a8'); fg.addColorStop(0.42, '#fff3d9'); fg.addColorStop(1, '#c9b18c');
  ctx.fillStyle = fg; ctx.beginPath();
  ctx.moveTo(0, -118); ctx.quadraticCurveTo(36, -70, 34, 6);
  ctx.quadraticCurveTo(30, 78, 12, 116); ctx.lineTo(-12, 116);
  ctx.quadraticCurveTo(-30, 78, -34, 6); ctx.quadraticCurveTo(-36, -70, 0, -118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff6b4a'; ctx.fillRect(-33, 26, 66, 13);
  // cockpit + pilot scarf
  ctx.beginPath(); ctx.ellipse(0, -34, 21, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1d4256'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-6, -48, 9, 17, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(190,235,255,.75)'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -52, 12, 0, Math.PI * 2); ctx.fillStyle = '#8c5a3c'; ctx.fill();
  ctx.fillStyle = '#5a3a26'; ctx.beginPath(); ctx.arc(0, -57, 12.5, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(6, -42);
  ctx.quadraticCurveTo(38 + Math.sin(t * 13) * 8, -30, 58 + Math.sin(t * 13 + 1) * 11, -12); ctx.stroke();
  // nose + propeller blur
  ctx.beginPath(); ctx.ellipse(0, -116, 17, 14, 0, 0, Math.PI * 2); ctx.fillStyle = '#8c3b2a'; ctx.fill();
  ctx.save(); ctx.translate(0, -124);
  ctx.fillStyle = 'rgba(70,44,28,.30)';
  ctx.beginPath(); ctx.ellipse(0, 0, 104, 15, Math.sin(t * 40) * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(70,44,28,.16)';
  ctx.beginPath(); ctx.ellipse(0, 0, 88, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // cargo crate under the wing, strapped, with condition pips
  ctx.save(); ctx.translate(0, 92);
  ctx.fillStyle = '#9a6a3f'; rr(ctx, -44, -8, 88, 56, 7); ctx.fill();
  ctx.strokeStyle = '#6e4a28'; ctx.lineWidth = 3.4; rr(ctx, -44, -8, 88, 56, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-44, 12); ctx.lineTo(44, 12); ctx.moveTo(-44, 32); ctx.lineTo(44, 32); ctx.stroke();
  ctx.fillStyle = '#5a3a26'; ctx.fillRect(-7, -8, 14, 56);
  ctx.fillStyle = '#ffd166'; ctx.font = '900 15px system-ui,sans-serif';
  ctx.textAlign = 'center'; ctx.fillText('MAIL', 0, 24);
  if (cargoPct < 55) { // cracks
    ctx.strokeStyle = 'rgba(40,22,10,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, -4); ctx.lineTo(-18, 14); ctx.lineTo(-28, 30); ctx.lineTo(-14, 46); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28, 2); ctx.lineTo(18, 20); ctx.lineTo(30, 40); ctx.stroke();
  }
  ctx.restore();
  // struts + wheels
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-26, 44); ctx.lineTo(-52, 104); ctx.moveTo(26, 44); ctx.lineTo(52, 104); ctx.stroke();
  for (const wx of [-56, 56]) {
    ctx.beginPath(); ctx.arc(wx, 112, 15, 0, Math.PI * 2); ctx.fillStyle = '#22303c'; ctx.fill();
    ctx.beginPath(); ctx.arc(wx, 112, 6, 0, Math.PI * 2); ctx.fillStyle = '#e8dcc4'; ctx.fill();
  }
  ctx.restore();
}

function banner(ctx, b, t) {
  if (!b) return;
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '900 54px "Avenir Next","Segoe UI",system-ui,sans-serif';
  const w = ctx.measureText(b.text).width;
  const pop = 1 + Math.max(0, 0.05 - Math.abs(Math.sin(t * 2.2)) * 0.05);
  ctx.translate(W / 2, 168); ctx.scale(pop, pop);
  ctx.shadowColor = 'rgba(60,20,0,.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  rr(ctx, -w / 2 - 38, -52, w + 76, b.sub ? 118 : 92, 22);
  ctx.fillStyle = 'rgba(10,34,44,.88)'; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 3; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  ctx.fillStyle = '#fff6e6'; ctx.textBaseline = 'middle';
  ctx.fillText(b.text, 0, b.sub ? -12 : 2);
  if (b.sub) {
    ctx.font = '800 24px "Avenir Next","Segoe UI",system-ui,sans-serif';
    ctx.fillStyle = '#ffd98a'; ctx.fillText(b.sub, 0, 34);
  }
  ctx.restore();
}

export function drawScene(ctx, f, opts = {}) {
  const t = opts.t ?? 2.4;
  const duskFrac = clamp(f.duskLeft / (f.sortie.par + 45), 0, 1);
  const { sunX } = drawSky(ctx, duskFrac, t);
  cloud(ctx, 240, 150, 1.15, '#8c5f7d', 0.8); cloud(ctx, 1060, 120, 1.3, '#7a5578', 0.85);
  cloud(ctx, 560, 96, 0.9, '#a06a80', 0.7); cloud(ctx, 120, 300, 0.85, '#c47a6a', 0.65);
  cloud(ctx, 1170, 286, 1.0, '#c47a6a', 0.6);
  birds(ctx, t);

  const scroll = f.progress * 9;
  // far island layer
  const farKinds = ['volcano', 'lighthouse', 'windmill', 'harbor'];
  for (let i = 0; i < 4; i++) {
    const x = (((i * 420 - scroll * 0.35) % 1680) + 1680) % 1680 - 200;
    const kind = opts.islandKind && i === 1 ? opts.islandKind : farKinds[(i + (opts.seedShift || 0)) % 4];
    if (kind === 'volcano') volcano(ctx, x, HORIZON + 6, 0.82, '#4a3a56');
    else if (kind === 'lighthouse') lighthouse(ctx, x, HORIZON + 6, 0.8, '#4a3a56', t);
    else if (kind === 'windmill') windmills(ctx, x, HORIZON + 6, 0.8, '#463a54', t);
    else harbor(ctx, x, HORIZON + 6, 0.8, '#463a54');
  }
  drawSea(ctx, sunX, t, f.speed);
  // near island layer, bigger and lower
  const nearKinds = ['harbor', 'terraces', 'lighthouse', 'windmill'];
  for (let i = 0; i < 3; i++) {
    const x = (((i * 640 - scroll * 0.8 + 300) % 1920) + 1920) % 1920 - 320;
    const kind = nearKinds[(i + (opts.seedShift || 0)) % 4];
    if (kind === 'harbor') harbor(ctx, x, HORIZON + 74, 1.05, '#23404e');
    else if (kind === 'terraces') terraces(ctx, x, HORIZON + 78, 1.0, '#1d3a34');
    else if (kind === 'lighthouse') lighthouse(ctx, x, HORIZON + 80, 1.0, '#23404e', t);
    else windmills(ctx, x, HORIZON + 76, 1.0, '#23404e', t);
  }
  // destination strip beacon when close / in shots
  if (f.progress > 78 || opts.showStrip) {
    const sx = 980, sy = HORIZON + 118;
    ctx.fillStyle = '#2e5d4b'; ctx.beginPath(); ctx.ellipse(sx, sy + 26, 230, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3f45'; ctx.beginPath();
    ctx.moveTo(sx - 150, sy + 34); ctx.lineTo(sx + 60, sy - 8); ctx.lineTo(sx + 120, sy - 2); ctx.lineTo(sx - 60, sy + 44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4; ctx.setLineDash([16, 14]);
    ctx.beginPath(); ctx.moveTo(sx - 104, sy + 30); ctx.lineTo(sx + 92, sy - 5); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(sx - 130 + i * 56, sy + 26 - i * 9, 6, 0, Math.PI * 2);
      ctx.fillStyle = Math.sin(t * 6 + i) > 0 ? '#ffd166' : '#ff8a3d'; ctx.fill();
    }
    tag(ctx, sx, sy - 52, `${f.to.name.toUpperCase()} STRIP`, '#0f7a5c', '#fff8ec', 19);
  }

  if (f.storm.state === 'offered' || opts.storm) stormWall(ctx, t);

  // gust column ahead-right with its price tags; a second, distant one
  gustColumn(ctx, 1010, 196, HORIZON + 96, t, 1.05, true);
  gustColumn(ctx, 330, 268, HORIZON + 60, t + 2, 0.62, false);

  // next ring dead ahead, the one after smaller. Cover staging shrinks and
  // drops both rings so the banner and every gust price tag stay readable:
  // big ring low-left of the gust column, small ring below the right tags.
  const nextRing = f.rings.find((r) => r.state === 'pending');
  const ringX = 640 + ((nextRing ? nextRing.lane : 0) - f.lane) * 90;
  if (opts.cover) {
    ring(ctx, 560, 384, 80, t, 'RING +250');
    ring(ctx, 1092, 446, 42, t + 1, null);
  } else {
    ring(ctx, ringX, 318, 118, t, 'RING +250');
    ring(ctx, ringX + 330, 262, 58, t + 1, null);
  }

  // glider, center-lower third, banking toward the ring
  const shakeX = f.shake ? Math.sin(t * 47) * 7 * f.shake : 0;
  const shakeY = f.shake ? Math.cos(t * 53) * 5 * f.shake : 0;
  glider(ctx, 620 + f.lane * 46 + shakeX, 540 + shakeY - f.pitch * 26, f.roll, f.pitch, t, f.cargoPct);

  // low-altitude / dusk warnings as edge vignettes
  if (f.alt < 110 && f.status === 'flying') {
    ctx.fillStyle = 'rgba(255,60,60,.14)'; ctx.fillRect(0, H - 90, W, 90);
    tag(ctx, W / 2, H - 118, 'PULL UP — SEA BELOW', '#c22f42', '#fff8ec', 22);
  }
  if (f.duskLeft < 30 && f.status === 'flying') {
    const g = ctx.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 820);
    g.addColorStop(0, 'rgba(60,10,40,0)'); g.addColorStop(1, 'rgba(60,10,40,.5)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  banner(ctx, opts.banner === undefined ? f.banner : opts.banner, t);
}

// Atlas map inside its panel: 18 islands, route arcs, sortie pins.
export function drawAtlas(ctx, x, y, w, h, unlocked, t = 2.4) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f2a65a'); g.addColorStop(0.45, '#2a7d8c'); g.addColorStop(1, '#0d4356');
  rr(ctx, 0, 0, w, h, 18); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,246,230,.16)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo((w / 7) * i, 0); ctx.lineTo((w / 7) * i, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, (h / 7) * i); ctx.lineTo(w, (h / 7) * i); ctx.stroke();
  }
  const px = (i) => (i.x / 100) * w, py = (i) => (i.y / 100) * h;
  const byId = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));
  // route arcs for unlocked sorties
  for (const s of SORTIES) {
    if (s.n > unlocked + 3) continue;
    const a = byId[s.from], b = byId[s.to];
    ctx.strokeStyle = s.n <= unlocked ? 'rgba(255,217,138,.85)' : 'rgba(255,246,230,.3)';
    ctx.lineWidth = s.n <= unlocked ? 2.6 : 1.6; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(px(a), py(a));
    ctx.quadraticCurveTo((px(a) + px(b)) / 2, Math.min(py(a), py(b)) - 44, px(b), py(b)); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const isl of ISLANDS) {
    const cx = px(isl), cy = py(isl);
    ctx.fillStyle = isl.kind === 'volcano' ? '#5a4258' : '#2e6d5a';
    ctx.beginPath(); ctx.ellipse(cx, cy, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9ae'; ctx.beginPath(); ctx.ellipse(cx, cy + 5, 32, 9, 0, 0, Math.PI); ctx.fill();
    if (isl.kind === 'volcano') {
      ctx.fillStyle = '#4a3a56'; ctx.beginPath();
      ctx.moveTo(cx - 17, cy); ctx.lineTo(cx, cy - 30); ctx.lineTo(cx + 17, cy); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy - 29, 6, 3, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffb347'; ctx.fill();
    } else if (isl.kind === 'lighthouse') {
      ctx.fillStyle = '#d94f30'; ctx.fillRect(cx - 4, cy - 30, 8, 30);
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(cx, cy - 34, 5, 0, Math.PI * 2); ctx.fill();
    } else if (isl.kind === 'windmill') {
      ctx.strokeStyle = '#fff3d9'; ctx.lineWidth = 3;
      for (let b = 0; b < 4; b++) {
        const a = t + (b * Math.PI) / 2;
        ctx.beginPath(); ctx.moveTo(cx, cy - 20);
        ctx.lineTo(cx + Math.cos(a) * 15, cy - 20 + Math.sin(a) * 15); ctx.stroke();
      }
      ctx.fillStyle = '#e8dcc4'; ctx.fillRect(cx - 4, cy - 20, 8, 20);
    } else {
      ctx.fillStyle = '#2c4453'; ctx.fillRect(cx - 12, cy - 14, 10, 14); ctx.fillRect(cx + 3, cy - 18, 10, 18);
      ctx.fillStyle = '#ffd98a'; ctx.fillRect(cx - 9, cy - 10, 3.4, 4); ctx.fillRect(cx + 6, cy - 13, 3.4, 4);
    }
    ctx.font = '800 12.5px "Avenir Next","Segoe UI",system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,28,36,.55)';
    const tw = ctx.measureText(isl.name).width;
    rr(ctx, cx - tw / 2 - 6, cy + 12, tw + 12, 19, 6); ctx.fill();
    ctx.fillStyle = '#fff6e6'; ctx.fillText(isl.name, cx, cy + 26);
  }
  // compass rose
  ctx.save(); ctx.translate(w - 58, 58); ctx.strokeStyle = 'rgba(255,246,230,.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath();
  ctx.moveTo(0, -30); ctx.lineTo(7, 0); ctx.lineTo(0, 30); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
  ctx.font = '900 15px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e6';
  ctx.fillText('N', 0, -38); ctx.restore();
  ctx.restore();
}
