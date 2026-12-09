// Texturen für die Heilanstalt St. Aurel. Alles wird zur Laufzeit gemalt: Wände mit Holzsockel,
// Holzvertäfelung, Fliesen, Backstein, Zellenbeton, Böden, Decken, Dekore und Haut/Kleidung der Insassen.
import * as THREE from '../../lib/three.module.min.js';
import { fbm, rand } from './tex.js';

const TAU = Math.PI * 2;
const R = (a, b) => a + rand() * (b - a);
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTex(c, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function normalFrom(hc, s = 2) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, out = cv(w, h), x = out.getContext('2d'), img = x.createImageData(w, h), d = img.data;
  const H = (a, b) => src[(((b + h) % h) * w + ((a + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const dx = (H(xx + 1, y) - H(xx - 1, y)) * s, dy = (H(xx, y + 1) - H(xx, y - 1)) * s, l = Math.hypot(dx, dy, 1), i = (y * w + xx) * 4; d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255; }
  x.putImageData(img, 0, 0); return out;
}
// Pixelrauschen (fein und fleckig)
function noiseLayer(c, amt, scale = 1, blotch = 0.5) {
  const x = c.getContext('2d'), img = x.getImageData(0, 0, c.width, c.height), d = img.data, w = c.width;
  for (let i = 0; i < d.length; i += 4) { const p = i / 4, px = p % w, py = (p / w) | 0; const n = (rand() - 0.5) * amt + (blotch ? (fbm(px / (60 * scale), py / (60 * scale), 3) - 0.5) * blotch : 0); const k = 1 + n; d[i] = Math.min(255, d[i] * k); d[i + 1] = Math.min(255, d[i + 1] * k); d[i + 2] = Math.min(255, d[i + 2] * k); }
  x.putImageData(img, 0, 0);
}
function stain(x, px, py, r, col, a) { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(0.6, col.replace('A', a * 0.45)); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r, r * R(0.5, 1.2), R(0, TAU), 0, TAU); x.fill(); }
function streaks(x, W, y0, y1, n, col, wMax = 18) { for (let i = 0; i < n; i++) { const sx = R(0, W), len = R((y1 - y0) * 0.2, y1 - y0), g = x.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, col.replace('A', R(0.15, 0.4))); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.fillRect(sx, y0, R(3, wMax), len); } }
function crack(x, px, py, len, col = 'rgba(20,18,14,.7)') { x.strokeStyle = col; x.lineWidth = R(0.8, 2); x.beginPath(); x.moveTo(px, py); let a = R(0, TAU); for (let i = 0; i < len; i++) { a += R(-0.6, 0.6); px += Math.cos(a) * R(4, 10); py += Math.sin(a) * R(4, 10); x.lineTo(px, py); if (rand() < 0.1) crack(x, px, py, len / 3, col); } x.stroke(); }
function pack(c, h, r, ns = 2.5) { return { map: toTex(c), normalMap: h ? toTex(normalFrom(h, ns), false) : null, roughnessMap: r ? toTex(r, false) : null }; }
function roughOf(W, H, base, wetSpots = 0, varA = 0.15) { const r = cv(W, H), x = r.getContext('2d'); x.fillStyle = `rgb(${base},${base},${base})`; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) stain(x, R(0, W), R(0, H), R(20, 90), 'rgba(255,255,255,A)', R(0, varA)); for (let i = 0; i < wetSpots; i++) stain(x, R(0, W), R(0, H), R(20, 120), 'rgba(0,0,0,A)', R(0.4, 0.9)); noiseLayer(r, 0.12, 1, 0); return r; }

// ---------- Wände (Textur deckt 2 m Breite und die ganze Raumhöhe ab) ----------
// Putz oben, Holzsockel unten (Station, Flure)
export function wainscotWall(plaster = [196, 190, 172], wood = [92, 64, 40], hgt = 3) {
  const W = 512, H = Math.round(512 * hgt / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  const yW = H * (1 - 1.15 / hgt), yR = yW - H * 0.03;
  x.fillStyle = `rgb(${plaster})`; x.fillRect(0, 0, W, yW); hx.fillStyle = '#909090'; hx.fillRect(0, 0, W, H);
  noiseLayer(c, 0.06, 1.2, 0.18);
  // Wasserflecken und Schmutzschlieren
  for (let i = 0; i < 6; i++) stain(x, R(0, W), R(0, yW * 0.5), R(40, 140), 'rgba(110,90,50,A)', R(0.08, 0.22));
  streaks(x, W, 0, yW, 14, 'rgba(70,60,40,A)', 14);
  for (let i = 0; i < 5; i++) crack(x, R(0, W), R(0, yW), 8 + rand() * 10);
  // abgeplatzter Putz
  for (let i = 0; i < 2; i++) { const px = R(0, W), py = R(0, yW), r = R(8, 22); x.fillStyle = `rgba(${plaster.map(v => v * 0.82 | 0)},.85)`; x.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = r * R(0.6, 1.2); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.fill(); hx.fillStyle = '#5a5a5a'; hx.beginPath(); hx.arc(px, py, r * 0.9, 0, TAU); hx.fill(); }
  // Grauschleier oben und unten am Putz
  let g = x.createLinearGradient(0, 0, 0, yW); g.addColorStop(0, 'rgba(30,26,20,.35)'); g.addColorStop(0.2, 'rgba(30,26,20,0)'); g.addColorStop(0.85, 'rgba(30,26,20,0)'); g.addColorStop(1, 'rgba(30,26,20,.35)'); x.fillStyle = g; x.fillRect(0, 0, W, yW);
  // Holzsockel aus senkrechten Brettern
  const bw = W / 8;
  for (let i = 0; i < 8; i++) { const k = R(0.8, 1.1); x.fillStyle = `rgb(${wood.map(v => Math.round(v * k))})`; x.fillRect(i * bw, yW, bw, H - yW); for (let j = 0; j < 30; j++) { x.strokeStyle = `rgba(30,18,8,${R(0.1, 0.3)})`; x.lineWidth = R(0.5, 1.5); x.beginPath(); const sx = i * bw + R(2, bw - 2); x.moveTo(sx, yW); x.bezierCurveTo(sx + R(-4, 4), yW + (H - yW) * 0.3, sx + R(-4, 4), yW + (H - yW) * 0.7, sx + R(-3, 3), H); x.stroke(); } x.fillStyle = 'rgba(15,8,4,.8)'; x.fillRect(i * bw, yW, 2, H - yW); hx.fillStyle = '#404040'; hx.fillRect(i * bw, yW, 3, H - yW); }
  // Handlauf
  x.fillStyle = `rgb(${wood.map(v => v * 0.7 | 0)})`; x.fillRect(0, yR, W, yW - yR + 6); x.fillStyle = 'rgba(255,230,190,.25)'; x.fillRect(0, yR, W, 3); hx.fillStyle = '#d0d0d0'; hx.fillRect(0, yR, W, yW - yR); hx.fillStyle = '#505050'; hx.fillRect(0, yW + 4, W, 4);
  // Sockelleiste und Schmutz unten
  x.fillStyle = 'rgba(20,12,6,.9)'; x.fillRect(0, H - 14, W, 14);
  g = x.createLinearGradient(0, H * 0.75, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,4,.55)'); x.fillStyle = g; x.fillRect(0, H * 0.75, W, H * 0.25);
  for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(200,180,140,${R(0.05, 0.15)})`; x.fillRect(R(0, W), yW + R(0, H - yW), R(10, 50), R(2, 5)); }
  hx.filter = 'blur(1px)'; hx.drawImage(h, 0, 0); hx.filter = 'none';
  return pack(c, h, roughOf(256, 384, 215, 0), 2);
}
// Dunkle Holzvertäfelung mit Kassetten (Verwaltung)
export function woodPanelWall(hgt = 3.2) {
  const W = 512, H = Math.round(512 * hgt / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, W, H); hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 2) { x.fillStyle = `rgba(${R(10, 40)},${R(6, 20)},0,${R(0.05, 0.15)})`; x.fillRect(0, y, W, 2); }
  for (let i = 0; i < 300; i++) { x.strokeStyle = `rgba(15,8,2,${R(0.05, 0.2)})`; x.lineWidth = R(0.5, 1.5); x.beginPath(); const sy = R(0, H); x.moveTo(0, sy); x.bezierCurveTo(W * 0.3, sy + R(-6, 6), W * 0.6, sy + R(-6, 6), W, sy + R(-4, 4)); x.stroke(); }
  const frame = (x0, y0, w, hh, motif) => {
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(x0, y0, w, 6); x.fillRect(x0, y0, 6, hh); x.fillStyle = 'rgba(255,200,140,.12)'; x.fillRect(x0, y0 + hh - 5, w, 5); x.fillRect(x0 + w - 5, y0, 5, hh);
    hx.fillStyle = '#b8b8b8'; hx.fillRect(x0 + 8, y0 + 8, w - 16, hh - 16); hx.fillStyle = '#505050'; hx.fillRect(x0, y0, w, 6); hx.fillRect(x0, y0, 6, hh);
    if (motif === 'diamond') { const cx2 = x0 + w / 2, cy = y0 + hh / 2; for (const s of [1, 0.7, 0.45]) { x.strokeStyle = `rgba(0,0,0,${0.5 * s})`; x.lineWidth = 4; x.beginPath(); x.moveTo(cx2, cy - hh * 0.4 * s); x.lineTo(cx2 + w * 0.4 * s, cy); x.lineTo(cx2, cy + hh * 0.4 * s); x.lineTo(cx2 - w * 0.4 * s, cy); x.closePath(); x.stroke(); hx.strokeStyle = s === 1 ? '#606060' : '#c8c8c8'; hx.lineWidth = 5; hx.stroke(); } }
    if (motif === 'rose') { const cx2 = x0 + w / 2, cy = y0 + hh / 2; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(cx2 + Math.cos(a) * w * 0.18, cy + Math.sin(a) * w * 0.18, w * 0.08, w * 0.04, a, 0, TAU); x.fill(); hx.fillStyle = '#d0d0d0'; hx.beginPath(); hx.ellipse(cx2 + Math.cos(a) * w * 0.18, cy + Math.sin(a) * w * 0.18, w * 0.08, w * 0.04, a, 0, TAU); hx.fill(); } }
  };
  const yTop = H * 0.12, yMid = H * 0.62;
  for (let i = 0; i < 2; i++) { frame(i * W / 2 + 14, yTop, W / 2 - 28, H * 0.12, 'rose'); frame(i * W / 2 + 14, yTop + H * 0.16, W / 2 - 28, yMid - yTop - H * 0.18, 'none'); frame(i * W / 2 + 14, yMid + 10, W / 2 - 28, H - yMid - 40, 'diamond'); }
  x.fillStyle = '#24180e'; x.fillRect(0, yMid - 10, W, 18); x.fillRect(0, 0, W, 20); x.fillRect(0, H - 22, W, 22); hx.fillStyle = '#e0e0e0'; hx.fillRect(0, yMid - 10, W, 18);
  for (let i = 0; i < 10; i++) stain(x, R(0, W), R(0, H), R(30, 120), 'rgba(0,0,0,A)', R(0.1, 0.3));
  noiseLayer(c, 0.08, 1, 0.25);
  hx.filter = 'blur(1.5px)'; hx.drawImage(h, 0, 0); hx.filter = 'none';
  return pack(c, h, roughOf(256, 384, 150, 0, 0.25), 3);
}
// Fliesen unten, Farbe oben (Bäder, Krankenstation)
export function tileWall(tile = [120, 160, 158], upper = [190, 186, 160], hgt = 3.4) {
  const W = 512, H = Math.round(512 * hgt / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  const yT = H * (1 - 1.7 / hgt), ts = W / 13;
  x.fillStyle = `rgb(${upper})`; x.fillRect(0, 0, W, yT); hx.fillStyle = '#909090'; hx.fillRect(0, 0, W, H);
  noiseLayer(c, 0.06, 1, 0.25);
  for (let i = 0; i < 8; i++) { const px = R(0, W), py = R(0, yT), r = R(15, 60); x.fillStyle = `rgba(${upper.map(v => v * 0.75 | 0)},.9)`; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, rr = r * R(0.5, 1.2); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.fill(); }
  streaks(x, W, 0, yT, 12, 'rgba(60,50,30,A)');
  x.fillStyle = '#3a3a32'; x.fillRect(0, yT, W, H - yT);
  for (let ty = yT + 4; ty < H; ty += ts) for (let tx = 0; tx < W; tx += ts) {
    if (rand() < 0.03) { x.fillStyle = '#4a463c'; x.fillRect(tx, ty, ts, ts); hx.fillStyle = '#404040'; hx.fillRect(tx, ty, ts, ts); continue; }
    const k = R(0.85, 1.08); x.fillStyle = `rgb(${tile.map(v => Math.round(v * k))})`; x.fillRect(tx + 1.5, ty + 1.5, ts - 3, ts - 3);
    const gg = x.createLinearGradient(tx, ty, tx + ts, ty + ts); gg.addColorStop(0, 'rgba(255,255,255,.12)'); gg.addColorStop(1, 'rgba(0,0,0,.1)'); x.fillStyle = gg; x.fillRect(tx + 1.5, ty + 1.5, ts - 3, ts - 3);
    hx.fillStyle = '#b0b0b0'; hx.fillRect(tx + 2, ty + 2, ts - 4, ts - 4);
  }
  x.fillStyle = `rgb(${tile.map(v => v * 0.6 | 0)})`; x.fillRect(0, yT - 6, W, 10); hx.fillStyle = '#d0d0d0'; hx.fillRect(0, yT - 6, W, 10);
  for (let i = 0; i < 6; i++) crack(x, R(0, W), R(yT, H), 10);
  for (let i = 0; i < 12; i++) stain(x, R(0, W), R(yT, H), R(20, 80), 'rgba(50,40,20,A)', R(0.1, 0.35));
  streaks(x, W, yT, H, 10, 'rgba(70,40,20,A)', 10);
  const g = x.createLinearGradient(0, H * 0.8, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,10,5,.6)'); x.fillStyle = g; x.fillRect(0, H * 0.8, W, H * 0.2);
  return pack(c, h, roughOf(256, 384, 90, 4, 0.3), 2.5);
}
// Feuchter Backstein (Kanäle)
export function brickWall(hgt = 3.2) {
  const W = 512, H = Math.round(512 * hgt / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  x.fillStyle = '#2a2420'; x.fillRect(0, 0, W, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, H);
  const bh = 22, bw = 64;
  for (let row = 0, y = 0; y < H; row++, y += bh) for (let xx = -(row % 2) * bw / 2; xx < W; xx += bw) {
    const k = R(0.7, 1.15), col = [R(70, 95), R(40, 52), R(30, 38)].map(v => Math.round(v * k)); x.fillStyle = `rgb(${col})`; x.fillRect(xx + 2, y + 2, bw - 4, bh - 4);
    hx.fillStyle = `rgb(${160 + R(-30, 30) | 0},${160},${160})`; hx.fillRect(xx + 3, y + 3, bw - 6, bh - 6);
  }
  noiseLayer(c, 0.15, 0.8, 0.4);
  // Nässe und Moos unten, Kalkausblühungen
  let g = x.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, 'rgba(10,14,8,0)'); g.addColorStop(1, 'rgba(10,18,8,.75)'); x.fillStyle = g; x.fillRect(0, H * 0.45, W, H * 0.55);
  for (let i = 0; i < 12; i++) stain(x, R(0, W), R(H * 0.6, H), R(20, 80), 'rgba(40,60,20,A)', R(0.2, 0.5));
  streaks(x, W, 0, H, 20, 'rgba(200,200,180,A)', 8);
  streaks(x, W, 0, H, 14, 'rgba(0,0,0,A)', 20);
  g = x.createLinearGradient(0, 0, 0, H * 0.15); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H * 0.15);
  return pack(c, h, roughOf(256, 384, 200, 5, 0.15), 2);
}
// Zellenwand: Beton, unten dunkelgrün gestrichen, Kratzer und Striche
export function cellWall(hgt = 3.2) {
  const W = 512, H = Math.round(512 * hgt / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  const yP = H * (1 - 1.4 / hgt);
  x.fillStyle = '#8a8676'; x.fillRect(0, 0, W, yP); x.fillStyle = '#2f4436'; x.fillRect(0, yP, W, H - yP); hx.fillStyle = '#909090'; hx.fillRect(0, 0, W, H);
  noiseLayer(c, 0.12, 0.8, 0.35);
  for (let i = 0; i < 14; i++) { const px = R(0, W), py = R(yP - 30, H), r = R(10, 45); x.fillStyle = 'rgba(110,108,96,.95)'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, rr = r * R(0.4, 1.2); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.fill(); hx.fillStyle = '#707070'; hx.beginPath(); hx.arc(px, py, r * 0.8, 0, TAU); hx.fill(); }
  x.fillStyle = '#1e2c22'; x.fillRect(0, yP - 4, W, 6);
  // Strichlisten
  for (let k = 0; k < 3; k++) { const bx = R(20, W - 120), by = R(yP + 20, H - 80); x.strokeStyle = 'rgba(220,220,200,.55)'; x.lineWidth = 2; for (let i = 0; i < 4 + (rand() * 12 | 0); i++) { const gx = bx + (i % 5) * 7 + Math.floor(i / 5) * 46; x.beginPath(); x.moveTo(gx, by); x.lineTo(gx + R(-2, 2), by + 30); x.stroke(); if (i % 5 === 4) { x.beginPath(); x.moveTo(gx - 32, by + 4); x.lineTo(gx + 4, by + 26); x.stroke(); } } }
  streaks(x, W, 0, H, 16, 'rgba(50,40,20,A)');
  for (let i = 0; i < 8; i++) crack(x, R(0, W), R(0, H), 12);
  return pack(c, h, roughOf(256, 384, 200, 3, 0.2), 2.5);
}
// Nackter Beton für Technikräume
export function bareConcrete(hgt = 3) {
  const W = 512, H = Math.round(512 * hgt / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  x.fillStyle = '#5a5850'; x.fillRect(0, 0, W, H); hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
  noiseLayer(c, 0.2, 0.6, 0.5);
  for (let i = 0; i < 300; i++) { const px = R(0, W), py = R(0, H), r = R(0.5, 2.5); x.fillStyle = `rgba(20,20,18,${R(0.2, 0.6)})`; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); hx.fillStyle = '#404040'; hx.beginPath(); hx.arc(px, py, r, 0, TAU); hx.fill(); }
  x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, H / 2 - 2, W, 4); streaks(x, W, 0, H, 14, 'rgba(25,20,10,A)', 26);
  return pack(c, h, roughOf(256, 384, 220, 2, 0.1), 2);
}

// ---------- Böden (Textur deckt 2 × 2 m) ----------
export function mosaicFloor(col = [196, 194, 182]) {
  const S = 512, c = cv(S, S), h = cv(S, S), x = c.getContext('2d'), hx = h.getContext('2d'), ts = S / 20;
  x.fillStyle = '#38362e'; x.fillRect(0, 0, S, S); hx.fillStyle = '#404040'; hx.fillRect(0, 0, S, S);
  for (let ty = 0; ty < S; ty += ts) for (let tx = 0; tx < S; tx += ts) { const k = R(0.78, 1.05), dark = rand() < 0.04; x.fillStyle = dark ? '#5a5444' : `rgb(${col.map(v => Math.round(v * k))})`; x.fillRect(tx + 1.2, ty + 1.2, ts - 2.4, ts - 2.4); hx.fillStyle = '#b0b0b0'; hx.fillRect(tx + 1.5, ty + 1.5, ts - 3, ts - 3); }
  noiseLayer(c, 0.08, 1, 0.35);
  for (let i = 0; i < 18; i++) stain(x, R(0, S), R(0, S), R(20, 110), 'rgba(50,40,20,A)', R(0.1, 0.4));
  for (let i = 0; i < 5; i++) crack(x, R(0, S), R(0, S), 14);
  return pack(c, h, roughOf(256, 256, 120, 8, 0.3), 2);
}
export function carpetFloor(col = [150, 138, 110]) {
  const S = 512, c = cv(S, S), x = c.getContext('2d');
  x.fillStyle = `rgb(${col})`; x.fillRect(0, 0, S, S);
  const img = x.getImageData(0, 0, S, S), d = img.data; for (let i = 0; i < d.length; i += 4) { const k = 1 + (rand() - 0.5) * 0.35; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } x.putImageData(img, 0, 0);
  noiseLayer(c, 0, 1.5, 0.4);
  for (let i = 0; i < 14; i++) stain(x, R(0, S), R(0, S), R(20, 90), 'rgba(60,45,25,A)', R(0.15, 0.45));
  for (let i = 0; i < 3; i++) stain(x, R(0, S), R(0, S), R(8, 30), 'rgba(60,8,6,A)', R(0.2, 0.5));
  const h = cv(S, S), hx = h.getContext('2d'); hx.drawImage(c, 0, 0);
  return pack(c, h, roughOf(128, 128, 250, 0, 0.05), 1.2);
}
export function plankFloor(col = [84, 60, 40]) {
  const W = 512, H = 512, c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d'), pw = W / 7;
  for (let i = 0; i < 7; i++) {
    let y = -R(0, 300); while (y < H) { const len = R(220, 420), k = R(0.7, 1.15); x.fillStyle = `rgb(${col.map(v => Math.round(v * k))})`; x.fillRect(i * pw, y, pw, len); for (let j = 0; j < 22; j++) { x.strokeStyle = `rgba(20,10,4,${R(0.1, 0.35)})`; x.lineWidth = R(0.5, 1.5); const sx = i * pw + R(3, pw - 3); x.beginPath(); x.moveTo(sx, y); x.bezierCurveTo(sx + R(-5, 5), y + len * 0.3, sx + R(-5, 5), y + len * 0.6, sx, y + len); x.stroke(); } x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(i * pw, y, pw, 2); hx.fillStyle = '#303030'; hx.fillRect(i * pw, y, pw, 3); y += len; }
    x.fillStyle = 'rgba(0,0,0,.8)'; x.fillRect(i * pw, 0, 2, H); hx.fillStyle = '#202020'; hx.fillRect(i * pw, 0, 3, H);
  }
  hx.fillStyle = 'rgba(160,160,160,.5)'; for (let i = 0; i < 7; i++) hx.fillRect(i * pw + 3, 0, pw - 4, H);
  noiseLayer(c, 0.1, 1, 0.35);
  for (let i = 0; i < 14; i++) stain(x, R(0, W), R(0, H), R(20, 100), 'rgba(10,8,4,A)', R(0.15, 0.45));
  for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(180,170,150,${R(0.05, 0.12)})`; x.fillRect(R(0, W), R(0, H), R(30, 90), R(1, 3)); }
  return pack(c, h, roughOf(256, 256, 170, 2, 0.25), 2.5);
}
export function wetConcreteFloor() {
  const S = 512, c = cv(S, S), h = cv(S, S), x = c.getContext('2d'), hx = h.getContext('2d');
  x.fillStyle = '#3e3c36'; x.fillRect(0, 0, S, S); hx.fillStyle = '#808080'; hx.fillRect(0, 0, S, S);
  noiseLayer(c, 0.25, 0.6, 0.6);
  for (let i = 0; i < 20; i++) stain(x, R(0, S), R(0, S), R(30, 120), 'rgba(10,12,8,A)', R(0.2, 0.5));
  for (let i = 0; i < 200; i++) { const px = R(0, S), py = R(0, S); x.fillStyle = `rgba(0,0,0,${R(0.2, 0.5)})`; x.fillRect(px, py, R(1, 3), R(1, 3)); }
  for (let i = 0; i < 6; i++) crack(x, R(0, S), R(0, S), 16, 'rgba(10,10,8,.8)');
  return pack(c, h, roughOf(256, 256, 160, 14, 0.2), 1.5);
}
export function checkerFloor(a = [150, 146, 130], b = [60, 62, 56]) {
  const S = 512, c = cv(S, S), h = cv(S, S), x = c.getContext('2d'), hx = h.getContext('2d'), ts = S / 6;
  for (let ty = 0; ty < 6; ty++) for (let tx = 0; tx < 6; tx++) { const k = R(0.9, 1.05), col = (tx + ty) % 2 ? a : b; x.fillStyle = `rgb(${col.map(v => Math.round(v * k))})`; x.fillRect(tx * ts, ty * ts, ts, ts); hx.fillStyle = '#a0a0a0'; hx.fillRect(tx * ts + 2, ty * ts + 2, ts - 4, ts - 4); }
  noiseLayer(c, 0.08, 1, 0.35);
  for (let i = 0; i < 14; i++) stain(x, R(0, S), R(0, S), R(20, 100), 'rgba(40,30,15,A)', R(0.15, 0.45));
  for (let i = 0; i < 4; i++) crack(x, R(0, S), R(0, S), 12);
  return pack(c, h, roughOf(256, 256, 130, 6, 0.3), 1.5);
}

// ---------- Decken ----------
export function plasterCeil() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#9a968a'; x.fillRect(0, 0, S, S); noiseLayer(c, 0.06, 1, 0.3);
  for (let i = 0; i < 8; i++) { const px = R(0, S), py = R(0, S), r = R(30, 120); stain(x, px, py, r, 'rgba(110,80,40,A)', R(0.15, 0.4)); x.strokeStyle = 'rgba(90,60,30,.3)'; x.lineWidth = 2; x.beginPath(); x.ellipse(px, py, r * 0.8, r * 0.6, R(0, 3), 0, TAU); x.stroke(); }
  for (let i = 0; i < 6; i++) crack(x, R(0, S), R(0, S), 14);
  return pack(c, null, null);
}
export function panelCeil() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#8a8676'; x.fillRect(0, 0, S, S); noiseLayer(c, 0.15, 1, 0.3);
  for (let i = 0; i < 2; i++) { x.fillStyle = 'rgba(30,26,20,.8)'; x.fillRect(i * S / 2, 0, 5, S); x.fillRect(0, i * S / 2, S, 5); }
  for (let i = 0; i < 6; i++) stain(x, R(0, S), R(0, S), R(30, 100), 'rgba(90,70,30,A)', R(0.2, 0.5));
  if (rand() < 0.9) { x.fillStyle = '#0a0a08'; x.fillRect(S / 2 + 5, S / 2 + 5, S / 2 - 10, S / 2 - 10); }
  return pack(c, null, null);
}

// ---------- Dekore ----------
function clampTex(c) { const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }
export function bloodPool() { const S = 256, c = cv(S, S), x = c.getContext('2d'); for (let i = 0; i < 16; i++) stain(x, 128 + R(-50, 50), 128 + R(-40, 40), R(15, 70), 'rgba(105,8,6,A)', R(0.6, 0.95)); for (let i = 0; i < 6; i++) stain(x, 128 + R(-30, 30), 128 + R(-30, 30), R(10, 40), 'rgba(40,2,2,A)', R(0.6, 0.9)); for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(90,6,5,.85)'; x.beginPath(); x.arc(128 + R(-115, 115), 128 + R(-115, 115), R(1, 5), 0, TAU); x.fill(); } return clampTex(c); }
export function bloodDrip() { const W = 256, H = 512, c = cv(W, H), x = c.getContext('2d'); for (let i = 0; i < 8; i++) stain(x, R(60, 196), R(40, 140), R(15, 50), 'rgba(70,6,4,A)', R(0.5, 0.9)); for (let i = 0; i < 9; i++) { const sx = R(70, 190), len = R(100, 420), w = R(2, 7); const g = x.createLinearGradient(0, 80, 0, 80 + len); g.addColorStop(0, 'rgba(70,6,4,.85)'); g.addColorStop(0.9, 'rgba(60,4,3,.7)'); g.addColorStop(1, 'rgba(60,4,3,0)'); x.fillStyle = g; x.fillRect(sx, 80, w, len); x.beginPath(); x.arc(sx + w / 2, 80 + len * 0.92, w * 0.9, 0, TAU); x.fill(); } return clampTex(c); }
export function bloodSmear() { const W = 512, H = 256, c = cv(W, H), x = c.getContext('2d'); for (let k = 0; k < 4; k++) { x.strokeStyle = `rgba(70,6,4,${R(0.4, 0.8)})`; x.lineCap = 'round'; x.lineWidth = R(8, 22); x.beginPath(); let px = 30, py = 128 + R(-50, 50); x.moveTo(px, py); for (let i = 0; i < 12; i++) { px += R(25, 45); py += R(-12, 12); x.lineTo(px, py); } x.stroke(); } for (let i = 0; i < 4; i++) { const hx = R(60, 450), hy = R(40, 200); x.fillStyle = 'rgba(70,6,4,.7)'; x.beginPath(); x.ellipse(hx, hy, 16, 20, 0, 0, TAU); x.fill(); for (let f = 0; f < 4; f++) { x.beginPath(); x.ellipse(hx - 14 + f * 9, hy - 28, 4, 10, 0, 0, TAU); x.fill(); } } return clampTex(c); }
export function scrawl(text, col = 'rgba(80,8,6,.85)') { const W = 1024, H = 256, c = cv(W, H), x = c.getContext('2d'); x.fillStyle = col; let fs = 120; x.font = `bold ${fs}px "Comic Sans MS", "Segoe Print", cursive`; while (x.measureText(text).width > W - 60 && fs > 40) { fs -= 6; x.font = `bold ${fs}px "Comic Sans MS", "Segoe Print", cursive`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(W / 2, H / 2); x.rotate(R(-0.06, 0.06)); x.fillText(text, 0, 0); x.restore(); for (let i = 0; i < 14; i++) { const sx = R(80, W - 80), len = R(20, 90); x.fillRect(sx, H / 2 + 30, R(2, 5), len); } return clampTex(c); }
export function paperScatter() { const S = 256, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#cfc6a8'; x.fillRect(0, 0, S, S); for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(40,36,28,.55)'; x.fillRect(24, 30 + i * 14, R(80, 200), 3); } for (let i = 0; i < 4; i++) stain(x, R(0, S), R(0, S), R(20, 70), 'rgba(120,90,40,A)', R(0.1, 0.3)); noiseLayer(c, 0.1, 1, 0.2); return toTex(c); }
export function signTex(text, bg = '#0d3a1a', fg = '#7dff9a') { const W = 512, H = 160, c = cv(W, H), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.font = 'bold 84px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 4); return toTex(c); }
export function plateTex(text) { const W = 512, H = 128, c = cv(W, H), x = c.getContext('2d'); x.fillStyle = '#c8c0a0'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a3426'; x.lineWidth = 8; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = '#2a2418'; x.font = 'bold 56px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 3); noiseLayer(c, 0.12, 1, 0.3); return toTex(c); }
export function mattressTex() { const S = 256, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#a8a088'; x.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 16) { x.fillStyle = 'rgba(60,70,90,.25)'; x.fillRect(i, 0, 6, S); } noiseLayer(c, 0.1, 1, 0.4); for (let i = 0; i < 6; i++) stain(x, R(0, S), R(0, S), R(20, 70), 'rgba(90,70,30,A)', R(0.2, 0.5)); return toTex(c); }

// ---------- Insassen ----------
export function skinTex(tone = [196, 170, 150]) {
  const S = 256, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = `rgb(${tone})`; x.fillRect(0, 0, S, S); noiseLayer(c, 0.06, 0.6, 0.35);
  for (let i = 0; i < 30; i++) { x.strokeStyle = `rgba(80,70,110,${R(0.08, 0.2)})`; x.lineWidth = R(0.6, 1.6); x.beginPath(); let px = R(0, S), py = R(0, S); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += R(-14, 14); py += R(-14, 14); x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 10; i++) stain(x, R(0, S), R(0, S), R(10, 40), 'rgba(90,40,40,A)', R(0.1, 0.3));
  for (let i = 0; i < 6; i++) stain(x, R(0, S), R(0, S), R(6, 26), 'rgba(40,30,20,A)', R(0.2, 0.4));
  for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(120,50,50,.45)'; x.lineWidth = 2; const px = R(0, S), py = R(0, S); x.beginPath(); x.moveTo(px, py); x.lineTo(px + R(-30, 30), py + R(-30, 30)); x.stroke(); }
  return toTex(c);
}
export function clothTex(base = [170, 168, 150], stripes = false) {
  const S = 256, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, S, S);
  if (stripes) for (let i = 0; i < S; i += 22) { x.fillStyle = 'rgba(60,70,90,.3)'; x.fillRect(i, 0, 8, S); }
  for (let y = 0; y < S; y += 2) { x.fillStyle = `rgba(0,0,0,${R(0, 0.06)})`; x.fillRect(0, y, S, 1); }
  noiseLayer(c, 0.12, 0.8, 0.45);
  for (let i = 0; i < 14; i++) stain(x, R(0, S), R(0, S), R(10, 50), 'rgba(70,55,30,A)', R(0.2, 0.5));
  for (let i = 0; i < 5; i++) stain(x, R(0, S), R(0, S), R(8, 30), 'rgba(70,8,6,A)', R(0.3, 0.6));
  return toTex(c);
}

// ---------- Kapelle und Hof ----------
// Großer Sandstein mit Fugen, unten grün vom Regen
export function stoneWall(hgt = 7) {
  const W = 512, H = Math.round(512 * Math.min(hgt, 4) / 2), c = cv(W, H), h = cv(W, H), x = c.getContext('2d'), hx = h.getContext('2d');
  x.fillStyle = '#3a362e'; x.fillRect(0, 0, W, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, H);
  const bh = 64;
  for (let row = 0, y = 0; y < H; row++, y += bh) { let xx = -R(0, 100); while (xx < W) { const bw = R(90, 170), k = R(0.75, 1.1), col = [R(120, 140), R(110, 124), R(90, 100)].map(v => Math.round(v * k)); x.fillStyle = `rgb(${col})`; x.fillRect(xx + 3, y + 3, bw - 6, bh - 6); hx.fillStyle = `rgb(${170 + R(-20, 20) | 0},170,170)`; hx.fillRect(xx + 4, y + 4, bw - 8, bh - 8); xx += bw; } }
  noiseLayer(c, 0.18, 0.7, 0.45);
  let g = x.createLinearGradient(0, H * 0.55, 0, H); g.addColorStop(0, 'rgba(20,30,10,0)'); g.addColorStop(1, 'rgba(20,34,12,.6)'); x.fillStyle = g; x.fillRect(0, H * 0.55, W, H * 0.45);
  streaks(x, W, 0, H, 18, 'rgba(10,10,6,A)', 24);
  for (let i = 0; i < 8; i++) crack(x, R(0, W), R(0, H), 10);
  hx.filter = 'blur(1px)'; hx.drawImage(h, 0, 0); hx.filter = 'none';
  return pack(c, h, roughOf(256, 256, 210, 4, 0.2), 3);
}
export function gravelFloor() {
  const S = 512, c = cv(S, S), h = cv(S, S), x = c.getContext('2d'), hx = h.getContext('2d');
  x.fillStyle = '#4a463e'; x.fillRect(0, 0, S, S); hx.fillStyle = '#404040'; hx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const px = R(0, S), py = R(0, S), r = R(1.5, 5), k = R(0.5, 1.2); x.fillStyle = `rgb(${[110, 104, 92].map(v => v * k | 0)})`; x.beginPath(); x.ellipse(px, py, r, r * R(0.6, 1), R(0, TAU), 0, TAU); x.fill(); hx.fillStyle = `rgb(${150 + r * 18 | 0},0,0)`; hx.beginPath(); hx.arc(px, py, r * 0.8, 0, TAU); hx.fill(); }
  for (let i = 0; i < 12; i++) stain(x, R(0, S), R(0, S), R(30, 100), 'rgba(8,10,6,A)', R(0.3, 0.6));
  return pack(c, h, roughOf(256, 256, 120, 12, 0.3), 2.5);
}
export function beamCeil() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#2a2018'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 64) { x.fillStyle = `rgb(${R(50, 70) | 0},${R(34, 44) | 0},${R(22, 28) | 0})`; x.fillRect(i + 2, 0, 60, S); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(i, 0, 3, S); }
  noiseLayer(c, 0.12, 1, 0.4); return pack(c, null, null);
}

// ---------- Mehr Blut ----------
// Schleifspur: ein Körper wurde über den Boden gezogen (lang, mit Fingerstreifen am Rand)
export function bloodTrail() {
  const W = 1024, H = 256, c = cv(W, H), x = c.getContext('2d');
  for (let k = 0; k < 7; k++) { const y0 = H / 2 + R(-40, 40); x.strokeStyle = `rgba(${R(50, 80) | 0},4,3,${R(0.25, 0.6)})`; x.lineCap = 'round'; x.lineWidth = R(18, 60); x.beginPath(); x.moveTo(R(0, 80), y0); let px = 0, py = y0; for (let i = 0; i < 16; i++) { px += R(55, 75); py += R(-10, 10); x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 26; i++) { const sx = R(0, W), sy = H / 2 + R(-70, 70); x.strokeStyle = `rgba(60,4,3,${R(0.3, 0.7)})`; x.lineWidth = R(2, 6); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + R(40, 140), sy + R(-6, 6)); x.stroke(); }
  for (let i = 0; i < 8; i++) stain(x, R(0, W * 0.3), H / 2 + R(-30, 30), R(30, 70), 'rgba(55,3,2,A)', R(0.6, 0.9));
  const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// Spritzer: Tropfen strahlenförmig um einen Einschlag
export function bloodSplat() {
  const S = 512, c = cv(S, S), x = c.getContext('2d');
  stain(x, S / 2, S / 2, R(40, 70), 'rgba(60,4,3,A)', 0.95);
  for (let i = 0; i < 60; i++) { const a = R(0, TAU), d = R(40, 240), r = R(2, 12) * (1 - d / 300); x.fillStyle = `rgba(${R(50, 80) | 0},4,3,.9)`; x.beginPath(); x.ellipse(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, r * 2.2, r, a, 0, TAU); x.fill(); if (rnd2() < 0.3) { x.strokeStyle = 'rgba(60,4,3,.7)'; x.lineWidth = r * 0.6; x.beginPath(); x.moveTo(S / 2 + Math.cos(a) * 40, S / 2 + Math.sin(a) * 40); x.lineTo(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d); x.stroke(); } }
  const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
const rnd2 = () => rand();
// Handabdrücke, verschmiert nach unten
export function bloodHands() {
  const W = 512, H = 512, c = cv(W, H), x = c.getContext('2d');
  for (let k = 0; k < 5; k++) {
    const hx = R(80, 430), hy = R(60, 300), a = R(-0.5, 0.5); x.save(); x.translate(hx, hy); x.rotate(a); x.fillStyle = `rgba(${R(55, 85) | 0},5,4,${R(0.6, 0.9)})`;
    x.beginPath(); x.ellipse(0, 0, 26, 32, 0, 0, TAU); x.fill();
    for (let f = 0; f < 4; f++) { x.beginPath(); x.ellipse(-20 + f * 13, -46, 6, 18, (f - 1.5) * 0.12, 0, TAU); x.fill(); }
    x.beginPath(); x.ellipse(30, -6, 7, 16, -0.9, 0, TAU); x.fill();
    const g = x.createLinearGradient(0, 20, 0, R(120, 260)); g.addColorStop(0, 'rgba(60,4,3,.7)'); g.addColorStop(1, 'rgba(60,4,3,0)'); x.fillStyle = g; for (let f = 0; f < 4; f++) x.fillRect(-22 + f * 13, 10, R(5, 9), R(80, 220));
    x.restore();
  }
  const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// Bettlaken mit großen Blutflecken
export function bloodSheet() {
  const S = 256, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = '#bab4a2'; x.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) { x.fillStyle = `rgba(0,0,0,${R(0, 0.05)})`; x.fillRect(0, y, S, 1); }
  noiseLayer(c, 0.1, 0.8, 0.4);
  for (let i = 0; i < 6; i++) stain(x, R(0, S), R(0, S), R(20, 60), 'rgba(90,70,40,A)', R(0.2, 0.4));
  for (let i = 0; i < 4; i++) stain(x, R(40, 216), R(40, 216), R(25, 70), 'rgba(80,6,4,A)', R(0.7, 0.95));
  return toTex(c);
}

// ---------- Leichen ----------
// Fahle, graublaue Haut mit Totenflecken, Blutergüssen, Adern und eingetrocknetem Blut
export function corpseSkin() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = 'rgb(104,100,94)'; x.fillRect(0, 0, S, S);
  noiseLayer(c, 0.07, 0.6, 0.4);
  for (let i = 0; i < 18; i++) stain(x, R(0, S), R(0, S), R(30, 110), 'rgba(90,60,110,A)', R(0.2, 0.45));     // Totenflecken
  for (let i = 0; i < 10; i++) stain(x, R(0, S), R(0, S), R(10, 40), 'rgba(70,90,60,A)', R(0.15, 0.35));     // Verfärbung
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(60,60,110,${R(0.15, 0.35)})`; x.lineWidth = R(0.6, 2); x.beginPath(); let px = R(0, S), py = R(0, S); x.moveTo(px, py); for (let k = 0; k < 7; k++) { px += R(-14, 14); py += R(-14, 14); x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 16; i++) stain(x, R(0, S), R(0, S), R(10, 60), 'rgba(60,4,3,A)', R(0.5, 0.9));       // Blut
  for (let i = 0; i < 12; i++) { const px = R(0, S), py = R(0, S); x.strokeStyle = 'rgba(70,6,4,.8)'; x.lineWidth = R(1, 3); x.beginPath(); x.moveTo(px, py); x.lineTo(px + R(-30, 30), py + R(-30, 30)); x.stroke(); } // Schnitte
  return toTex(c);
}
// Stoff, der sich mit Blut vollgesogen hat
export function corpseCloth(base = [116, 114, 102]) {
  const S = 512, c = cv(S, S), x = c.getContext('2d'); x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 26) { x.fillStyle = 'rgba(60,70,90,.18)'; x.fillRect(i, 0, 9, S); }
  noiseLayer(c, 0.14, 0.8, 0.5);
  for (let i = 0; i < 12; i++) stain(x, R(0, S), R(0, S), R(20, 90), 'rgba(70,55,30,A)', R(0.25, 0.5));
  for (let i = 0; i < 9; i++) stain(x, R(0, S), R(0, S), R(50, 160), 'rgba(55,3,2,A)', R(0.65, 0.95));
  for (let i = 0; i < 20; i++) { const sx = R(0, S); const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(60,3,2,.0)'); g.addColorStop(0.5, 'rgba(60,3,2,.6)'); g.addColorStop(1, 'rgba(60,3,2,0)'); x.fillStyle = g; x.fillRect(sx, R(0, S / 2), R(3, 10), R(60, 260)); }
  return toTex(c);
}
