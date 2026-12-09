// Fahrer und Karts für Turbo-Flitzer: acht eigene Figuren mit passenden Karts.
// Weiche PBR-Materialien, gemalte Gesichter als Abziehbild auf dem Kopf, Fahr- und Standposen.
import * as THREE from '../lib/three.module.min.js';

const TAU = Math.PI * 2;

// Kart-Stil, Farben, Klasse. look beschreibt die Figur.
export const RACERS = [
  { id: 'leo', name: 'Leo', desc: 'Blitzstarter', cls: 'mittel', kind: 'kid', kart: 'sport', col: { paint: '#e5242f', trim: '#ffd23d', accent: '#ffffff', rim: '#ffc61a', seat: '#2a2d33' },
    look: { skin: '#f6cba5', hair: '#6b3a1e', hairStyle: 'spiky', cap: '#e5242f', capLogo: 'bolt', shirt: '#ffffff', shirtLogo: 'bolt', jacket: '#e5242f', jacketTrim: '#ffd23d', pants: '#3a3f4a', shoes: '#e5242f', soles: '#ffffff', gloves: '#2a2d33', eyes: '#6b3a1e', face: 'grin', bandage: true, goggles: 'neck', pose: 'fist' } },
  { id: 'rexo', name: 'Rexo', desc: 'Dino mit Fliegerbrille', cls: 'schwer', kind: 'dino', kart: 'buggy', col: { paint: '#6fbf3a', trim: '#f3e6c4', accent: '#ff8a1f', rim: '#ff8a1f', seat: '#2a2d33' },
    look: { skin: '#4fa83a', belly: '#f3e6c4', spikes: '#ff8a1f', scarf: '#e5342a', belt: '#7a4a24', eyes: '#2a1a10', face: 'grin', goggles: 'head', pose: 'thumb' } },
  { id: 'zora', name: 'Zora', desc: 'Flinke Füchsin', cls: 'leicht', kind: 'fox', kart: 'star', col: { paint: '#8a4fd6', trim: '#ffd23d', accent: '#ffffff', rim: '#8a4fd6', seat: '#2a2d33' },
    look: { skin: '#f28a2e', belly: '#fff4e6', shirt: '#7b3fc8', shirtLogo: 'star', pants: '#7b3fc8', shoes: '#8a4fd6', soles: '#ffd23d', gloves: '#6a2fb0', eyes: '#5a2a10', face: 'wink', goggles: 'headPurple', pose: 'peace' } },
  { id: 'kira', name: 'Kira', desc: 'Ruhige Profi-Fahrerin', cls: 'mittel', kind: 'kid', kart: 'checker', col: { paint: '#ffd21f', trim: '#1d1f24', accent: '#ffffff', rim: '#ffd21f', seat: '#1d1f24' },
    look: { skin: '#f8d2b4', hair: '#ffc414', hairStyle: 'ponytail', bow: '#1d1f24', shirt: '#ffd21f', checker: true, jacket: '#ffd21f', jacketTrim: '#1d1f24', pants: '#ffd21f', shoes: '#1d1f24', soles: '#ffffff', gloves: '#1d1f24', eyes: '#7a3fb8', face: 'smirk', earring: true, pose: 'cross' } },
  { id: 'pip', name: 'Pip', desc: 'Pinguin vom Gletscher', cls: 'leicht', kind: 'penguin', kart: 'buggy', col: { paint: '#3fa9f5', trim: '#ffffff', accent: '#ff8a1f', rim: '#ffffff', seat: '#1d2a44' },
    look: { skin: '#1d2a44', belly: '#ffffff', patch: '#ffffff', beak: '#ffa21f', scarf: '#3fa9f5', cap: '#7a4a24', eyes: '#1d1410', face: 'smile', goggles: 'head', pose: 'wave' } },
  { id: 'bruno', name: 'Bruno', desc: 'Bär aus der Werkstatt', cls: 'schwer', kind: 'bear', kart: 'buggy', col: { paint: '#ff7a1f', trim: '#3a3f4a', accent: '#ffd23d', rim: '#3a3f4a', seat: '#2a2d33' },
    look: { skin: '#8a5a34', belly: '#d9b48a', shirt: '#ff7a1f', pants: '#2f5fa8', overall: true, cap: '#2f5fa8', capBack: true, eyes: '#1d1410', face: 'grin', pose: 'fist' } },
  { id: 'rika', name: 'Rika', desc: 'DJ mit Kopfhörern', cls: 'leicht', kind: 'kid', kart: 'star', col: { paint: '#ff4fa3', trim: '#1d1f24', accent: '#ffffff', rim: '#ffffff', seat: '#1d1f24' },
    look: { skin: '#f3c7a6', hair: '#ff6fb5', hairStyle: 'buns', shirt: '#1d1f24', shirtLogo: 'heart', jacket: '#ff4fa3', jacketTrim: '#ffffff', pants: '#1d1f24', shoes: '#ffffff', soles: '#ff4fa3', gloves: '#ff4fa3', eyes: '#2f8fe8', face: 'smile', headphones: true, pose: 'peace' } },
  { id: 'volt', name: 'Volt', desc: 'Rennroboter', cls: 'schwer', kind: 'robot', kart: 'sport', col: { paint: '#19b3a6', trim: '#1d1f24', accent: '#ffd23d', rim: '#c9d2da', seat: '#1d1f24' },
    look: { skin: '#c9d2da', shirt: '#19b3a6', pants: '#3a3f4a', eyes: '#6ff6ff', face: 'robot', pose: 'thumb' } },
];

// Die Inselabenteurer aus der ersten Insel-Party, neu gebaut in der Grafik der Rennfahrer
export const ISLANDERS = [
  { id: 'marla', name: 'Marla', desc: 'Kapitänin mit Kompass', kind: 'kid', kart: 'sport', acc: 'captain', col: { paint: '#2f4f9a', trim: '#f2b705', accent: '#ffffff', rim: '#f2b705', seat: '#2a2d33' },
    look: { skin: '#f5c9a0', hair: '#d9532b', hairStyle: 'ponytail', bow: '#1f2a4a', shirt: '#f2ead3', jacket: '#2f4f9a', jacketTrim: '#f2b705', pants: '#f2ead3', shoes: '#5a3418', soles: '#3a2414', eyes: '#2e8a5a', face: 'grin', pose: 'fist' } },
  { id: 'tiko', name: 'Tiko', desc: 'Tiefseetaucher', kind: 'kid', kart: 'buggy', acc: 'diver', col: { paint: '#f4b400', trim: '#c98a2a', accent: '#e5242f', rim: '#c98a2a', seat: '#2a2d33' },
    look: { skin: '#c98b5c', hair: '#2b1b10', shirt: '#f4b400', pants: '#f4b400', shoes: '#3d4145', soles: '#1d1f24', gloves: '#3d4145', eyes: '#3a2414', face: 'smile', pose: 'thumb' } },
  { id: 'basil', name: 'Basil', desc: 'Strandkoch', kind: 'kid', kart: 'checker', acc: 'chef', col: { paint: '#ffffff', trim: '#e5242f', accent: '#3d4a5c', rim: '#e5242f', seat: '#3d4a5c' },
    look: { skin: '#ffe0c4', hair: '#7a5230', shirt: '#ffffff', pants: '#3d4a5c', shoes: '#2a2a2a', soles: '#ffffff', scarf: '#e5242f', eyes: '#4a6aa8', face: 'smile', pose: 'wave' } },
  { id: 'juna', name: 'Juna', desc: 'Dschungelforscherin', kind: 'kid', kart: 'buggy', acc: 'explorer', col: { paint: '#7a6a3a', trim: '#e8dcb0', accent: '#5a3418', rim: '#e8dcb0', seat: '#3a2414' },
    look: { skin: '#8a5533', hair: '#2b1b10', shirt: '#c9b27a', pants: '#7a6a3a', shoes: '#5a3418', soles: '#2a1a10', belt: '#5a3418', eyes: '#3a2414', face: 'smirk', pose: 'cross' } },
  { id: 'bolt', name: 'Bolt', desc: 'Kleiner Inselroboter', kind: 'robot', kart: 'sport', acc: 'bolt', col: { paint: '#3fb8a8', trim: '#f4b400', accent: '#ffffff', rim: '#c9d2da', seat: '#2f3b52' },
    look: { skin: '#9fd9d0', shirt: '#5fd1c4', pants: '#3d7f86', eyes: '#7dfcff', face: 'robot', pose: 'wave' } },
  { id: 'nyx', name: 'Nyx', desc: 'Sternenzauberin', kind: 'kid', kart: 'star', acc: 'witch', col: { paint: '#6a3fb5', trim: '#ffd23d', accent: '#ffffff', rim: '#ffd23d', seat: '#2a1a4a' },
    look: { skin: '#f2d2e8', hair: '#f4f1ff', shirt: '#6a3fb5', pants: '#4b2a85', shoes: '#2a1a4a', soles: '#ffd23d', eyes: '#8a4fd6', face: 'wink', pose: 'peace' } },
  { id: 'kai', name: 'Kai', desc: 'Wellenreiter', kind: 'kid', kart: 'sport', acc: 'surfer', col: { paint: '#2fc4b2', trim: '#ff7a3d', accent: '#ffffff', rim: '#ffffff', seat: '#1d2a44' },
    look: { skin: '#e0a878', hair: '#ffd23d', hairStyle: 'spiky', shirt: '#ff7a3d', pants: '#2f8fe8', shoes: '#ffffff', soles: '#2f8fe8', eyes: '#2a6ab8', face: 'grin', pose: 'thumb' } },
  { id: 'flora', name: 'Flora', desc: 'Gärtnerin mit Blumenkranz', kind: 'kid', kart: 'star', acc: 'flora', col: { paint: '#4caf50', trim: '#ff6fa8', accent: '#fff3c4', rim: '#ff6fa8', seat: '#2a2d33' },
    look: { skin: '#f5c9a0', hair: '#8a4b2a', shirt: '#fff3c4', pants: '#4caf50', overall: true, shoes: '#7a4f2a', soles: '#3a2414', eyes: '#3a8a3a', face: 'smile', pose: 'wave' } },
];

// ---------- Materialien ----------
// Feine Normalenkarte (Stoff, Gummi, Lack-Orangenhaut)
const nmCache = {};
function fineNormal(kind) {
  if (nmCache[kind]) return nmCache[kind];
  const S0 = 256, cv = document.createElement('canvas'); cv.width = cv.height = S0; const c = cv.getContext('2d'), img = c.createImageData(S0, S0), h = new Float32Array(S0 * S0);
  for (let y = 0; y < S0; y++) for (let x = 0; x < S0; x++) {
    let v = Math.random() * 0.35;
    if (kind === 'cloth') v += (Math.sin(x * 0.8) * Math.sin(y * 0.8 + (x % 8 < 4 ? 1.6 : 0)) * 0.5);
    if (kind === 'skin') v = Math.random() * 0.12;
    h[y * S0 + x] = v;
  }
  for (let y = 0; y < S0; y++) for (let x = 0; x < S0; x++) { const dx = h[y * S0 + (x + 1) % S0] - h[y * S0 + (x - 1 + S0) % S0], dy = h[((y + 1) % S0) * S0 + x] - h[((y - 1 + S0) % S0) * S0 + x], l = Math.hypot(dx, dy, 1), i = (y * S0 + x) * 4; img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  c.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kind === 'cloth' ? 6 : 3, kind === 'cloth' ? 6 : 3); nmCache[kind] = t; return t;
}
// Randlicht wie im Studio: heller Saum an den Konturen, getönt mit der Materialfarbe
function addRim(m, k) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float fr = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); outgoingLight += (vec3(0.55, 0.62, 0.75) + diffuseColor.rgb * 0.6) * ${k.toFixed(2)} * pow(fr, 3.0); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'rim' + k.toFixed(2);
  return m;
}
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o); if (matCache.has(key) && !o.map) return matCache.get(key);
  const phys = o.cc || o.sheen || o.an;
  const m = phys ? new THREE.MeshPhysicalMaterial({ color, roughness: o.r ?? 0.5, metalness: o.m ?? 0, clearcoat: o.cc || 0, clearcoatRoughness: 0.12, sheen: o.sheen || 0, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5), sheenRoughness: 0.5, map: o.map || null, emissive: o.e ? color : '#000000', emissiveIntensity: o.e || 0 })
    : new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0, map: o.map || null, emissive: o.e ? (o.ec || color) : '#000000', emissiveIntensity: o.e || 0, transparent: !!o.t, opacity: o.t || 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide });
  if (o.an) { m.anisotropy = o.an; m.anisotropyRotation = Math.PI / 2; }
  if (o.nm) { m.normalMap = fineNormal(o.nm); m.normalScale = new THREE.Vector2(o.ns || 0.35, o.ns || 0.35); }
  if (!o.e && (o.rim ?? 1) > 0) addRim(m, (o.rim ?? 0.45) * 0.55);
  if (!o.map) matCache.set(key, m); return m;
}
const cloth = c => mat(c, { r: 0.78, sheen: 0.7, nm: 'cloth', ns: 0.45 });
const skinM = c => mat(c, { r: 0.5, sheen: 0.35, nm: 'skin', ns: 0.15, rim: 0.55 });
const plastic = c => mat(c, { r: 0.3, cc: 0.6 });
function ctex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const S = (r, m, ws = 28, hs = 20) => sh(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), m));
const C = (r, l, m) => sh(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 18), m));
const CY = (rt, rb, h, m, seg = 24) => sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m));
const CO = (r, h, m, seg = 12) => sh(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m));
const TO = (r, t, m, arc = TAU) => sh(new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 32, arc), m));
function rbox(w, h, d, r, m) {
  const s = new THREE.Shape(), x = w / 2 - r, y = d / 2 - r;
  s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, d / 2, x, d / 2); s.lineTo(-x, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -d / 2, -x, -d / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, h - r * 2), bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 4, curveSegments: 8 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + r, 0); g.computeVertexNormals();
  return sh(new THREE.Mesh(g, m));
}
// Abziehbild: Ebene mit Canvas-Textur
function decal(w, h, draw, size = 128) { const t = ctex(size, Math.round(size * h / w), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); return m; }
function boltPath(c, w, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(w * 0.62, h * 0.04); c.lineTo(w * 0.2, h * 0.56); c.lineTo(w * 0.47, h * 0.56); c.lineTo(w * 0.36, h * 0.96); c.lineTo(w * 0.82, h * 0.4); c.lineTo(w * 0.54, h * 0.4); c.closePath(); c.fill(); }
function starPath(c, cx, cy, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); c.fill(); }
function heartPath(c, cx, cy, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy + r * 0.8); c.bezierCurveTo(cx - r * 1.3, cy - r * 0.1, cx - r * 0.6, cy - r * 1.1, cx, cy - r * 0.4); c.bezierCurveTo(cx + r * 0.6, cy - r * 1.1, cx + r * 1.3, cy - r * 0.1, cx, cy + r * 0.8); c.fill(); }
function logoDecal(kind, w, fg = '#e5242f', bg = null) {
  return decal(w, w, (c, W, H) => { if (bg) { c.fillStyle = bg; c.beginPath(); c.arc(W / 2, H / 2, W * 0.48, 0, TAU); c.fill(); } if (kind === 'bolt') boltPath(c, W, H, fg); else if (kind === 'star') starPath(c, W / 2, H / 2, W * 0.45, fg); else if (kind === 'heart') heartPath(c, W / 2, H / 2, W * 0.4, fg); else if (kind === 'paw') { c.fillStyle = fg; c.beginPath(); c.ellipse(W / 2, H * 0.62, W * 0.2, H * 0.17, 0, 0, TAU); c.fill(); [[0.28, 0.36], [0.42, 0.24], [0.58, 0.24], [0.72, 0.36]].forEach(([x, y]) => { c.beginPath(); c.ellipse(W * x, H * y, W * 0.08, H * 0.1, 0, 0, TAU); c.fill(); }); } });
}

// ---------- Gesichter ----------
function faceTex(L, animal) {
  return ctex(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const ey = h * 0.5, ex = w * 0.15, er = h * 0.25;
    const eye = (x, wink) => {
      if (wink) { c.strokeStyle = '#2a1a10'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - er * 0.8, ey + 6); c.quadraticCurveTo(x, ey - er * 0.6, x + er * 0.8, ey + 6); c.stroke(); return; }
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, ey, er * 0.78, er, 0, 0, TAU); c.fill();
      const g = c.createLinearGradient(0, ey - er, 0, ey + er); g.addColorStop(0, '#1d1410'); g.addColorStop(0.45, L.eyes); g.addColorStop(1, new THREE.Color(L.eyes).lerp(new THREE.Color('#ffffff'), 0.45).getStyle());
      c.fillStyle = g; c.beginPath(); c.ellipse(x, ey + er * 0.08, er * 0.6, er * 0.84, 0, 0, TAU); c.fill();
      c.fillStyle = '#120c08'; c.beginPath(); c.ellipse(x, ey + er * 0.12, er * 0.3, er * 0.44, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x - er * 0.2, ey - er * 0.3, er * 0.2, er * 0.24, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(x + er * 0.24, ey + er * 0.36, er * 0.09, 0, TAU); c.fill();
      c.strokeStyle = '#1d1410'; c.lineWidth = 7; c.beginPath(); c.ellipse(x, ey, er * 0.8, er * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    };
    if (L.face === 'robot') {
      c.fillStyle = '#0b1a22'; c.beginPath(); c.roundRect(w * 0.29, h * 0.2, w * 0.42, h * 0.62, 40); c.fill();
      c.shadowColor = L.eyes; c.shadowBlur = 24; c.fillStyle = L.eyes;
      for (const s of [-1, 1]) { c.beginPath(); c.roundRect(w / 2 + s * w * 0.075 - 22, h * 0.36, 44, 62, 18); c.fill(); }
      c.lineWidth = 9; c.strokeStyle = L.eyes; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h * 0.58, 36, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); c.shadowBlur = 0; return;
    }
    if (L.patch) { c.fillStyle = L.patch; c.beginPath(); c.ellipse(w / 2 - ex, ey + er * 0.2, er * 1.6, er * 1.9, 0, 0, TAU); c.ellipse(w / 2 + ex, ey + er * 0.2, er * 1.6, er * 1.9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w / 2, ey + er * 1.4, ex * 1.6, er * 1.5, 0, 0, TAU); c.fill(); }
    if (!L.paintEyes) { /* Augen sind 3D */ } else { eye(w / 2 - ex, false); eye(w / 2 + ex, L.face === 'wink'); }
    // Brauen
    const bc = L.hair && !animal ? new THREE.Color(L.hair).multiplyScalar(0.55).getStyle() : '#2a1a10';
    c.strokeStyle = bc; c.lineWidth = 10; c.lineCap = 'round';
    if (L.paintEyes) for (const s of [-1, 1]) { c.beginPath(); const x = w / 2 + s * ex; if (L.face === 'smirk') { c.moveTo(x - s * er * 0.7, ey - er * 1.25); c.lineTo(x + s * er * 0.75, ey - er * 1.42); } else { c.moveTo(x - er * 0.7, ey - er * 1.3); c.quadraticCurveTo(x, ey - er * 1.62, x + er * 0.7, ey - er * 1.36); } c.stroke(); }
    if (L.face === 'smirk' && L.paintEyes) { c.fillStyle = 'rgba(248,210,180,.95)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * ex, ey - er * 0.82, er * 0.9, er * 0.42, 0, 0, TAU); c.fill(); } c.strokeStyle = '#1d1410'; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * ex - er * 0.8, ey - er * 0.45); c.lineTo(w / 2 + s * ex + er * 0.8, ey - er * 0.5); c.stroke(); } }
    // Wangen
    c.fillStyle = 'rgba(255,110,120,.35)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * ex * 1.55, ey + er * 1.05, er * 0.5, er * 0.26, 0, 0, TAU); c.fill(); }
    if (L.bandage) { c.save(); c.translate(w / 2 + ex * 1.6, ey + er * 1.0); c.rotate(-0.4); c.fillStyle = '#f2d2a6'; c.beginPath(); c.roundRect(-30, -11, 60, 22, 8); c.fill(); c.fillStyle = '#d9b07a'; c.fillRect(-8, -9, 16, 18); c.restore(); }
    if (animal) return;
    // Mund
    const my = ey + er * 1.35; c.save(); c.translate(w / 2, my); c.scale(1.35, 1.35); c.translate(-w / 2, -my);
    if (L.face === 'grin' || L.face === 'wink') { c.fillStyle = '#7a1f1f'; c.beginPath(); c.moveTo(w / 2 - 44, my - 6); c.quadraticCurveTo(w / 2, my - 2, w / 2 + 44, my - 6); c.quadraticCurveTo(w / 2, my + 62, w / 2 - 44, my - 6); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(w / 2 - 36, my - 4); c.quadraticCurveTo(w / 2, my, w / 2 + 36, my - 4); c.lineTo(w / 2 + 30, my + 8); c.quadraticCurveTo(w / 2, my + 12, w / 2 - 30, my + 8); c.fill(); c.fillStyle = '#ff7b8a'; c.beginPath(); c.ellipse(w / 2, my + 30, 22, 12, 0, 0, TAU); c.fill(); }
    else if (L.face === 'smirk') { c.strokeStyle = '#7a3a2a'; c.lineWidth = 7; c.beginPath(); c.moveTo(w / 2 - 26, my + 6); c.quadraticCurveTo(w / 2 + 8, my + 14, w / 2 + 30, my - 4); c.stroke(); }
    else { c.fillStyle = '#7a1f1f'; c.beginPath(); c.moveTo(w / 2 - 30, my); c.quadraticCurveTo(w / 2, my + 40, w / 2 + 30, my); c.closePath(); c.fill(); c.fillStyle = '#ff7b8a'; c.beginPath(); c.ellipse(w / 2, my + 16, 13, 7, 0, 0, TAU); c.fill(); }
  });
}

// Augen als glänzende Kugeln mit gemalter Iris, Wimpernbogen und Braue
const eyeTexCache = {};
function eyeTex(col) {
  if (eyeTexCache[col]) return eyeTexCache[col];
  const t = ctex(512, 256, (c, w, h) => {
    c.fillStyle = '#fbfbfd'; c.fillRect(0, 0, w, h);
    const cx = w * 0.25, cy = h * 0.52, rx = w * 0.095, ry = h * 0.28;
    const g = c.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, new THREE.Color(col).multiplyScalar(0.35).getStyle()); g.addColorStop(0.55, col); g.addColorStop(1, new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.55).getStyle());
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#0d0907'; c.beginPath(); c.ellipse(cx, cy + ry * 0.05, rx * 0.48, ry * 0.5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(cx - rx * 0.35, cy - ry * 0.42, rx * 0.3, ry * 0.26, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(cx + rx * 0.38, cy + ry * 0.45, rx * 0.13, ry * 0.11, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy + ry * 0.1, rx * 0.75, ry * 0.7, 0, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    const sh2 = c.createLinearGradient(0, 0, 0, h * 0.5); sh2.addColorStop(0, 'rgba(60,40,40,.35)'); sh2.addColorStop(1, 'rgba(60,40,40,0)'); c.fillStyle = sh2; c.fillRect(0, h * 0.2, w, h * 0.22);
  });
  eyeTexCache[col] = t; return t;
}
function addEyes(head, R, L, o = {}) {
  const ex = (o.ex ?? 0.33) * R, ey = (o.ey ?? 0.02) * R, re = (o.size ?? 0.21) * R, sz = o.sz ?? 1;
  const em = new THREE.MeshPhysicalMaterial({ map: eyeTex(L.eyes), emissiveMap: eyeTex(L.eyes), emissive: '#ffffff', emissiveIntensity: 0.22, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.03 });
  const lash = mat('#1d1410', { r: 0.6, rim: 0 }), browM = mat(L.hair && L.hair !== L.skin && !o.animal ? new THREE.Color(L.hair).multiplyScalar(0.55).getStyle() : '#3a2414', { r: 0.7, rim: 0 });
  for (const s of [-1, 1]) {
    const x = s * ex, y = ey, nx = x / R, ny = y / R, zs = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)) * R * sz;
    const g = new THREE.Group(); g.position.set(x, y, zs - re * 0.22); g.rotation.set(-ny * 0.6, nx * 0.9, 0); head.add(g);
    const wink = L.face === 'wink' && s > 0;
    if (wink) { const a = TO(re * 0.75, re * 0.12, lash, Math.PI * 0.8); a.rotation.z = Math.PI * 0.1; a.position.set(0, -re * 0.25, re * 0.3); a.scale.set(1, 0.7, 1); g.add(a); }
    else {
      const eb = new THREE.Mesh(new THREE.SphereGeometry(re, 32, 24), em); eb.scale.set(0.78, 1.0, 0.5); g.add(eb);
      const lid = TO(re * 0.97, re * 0.17, lash, Math.PI * 0.92); lid.rotation.z = Math.PI * 0.04; lid.scale.set(0.8, 1.02, 0.5); lid.position.z = re * 0.05; g.add(lid);
      const tip = CO(re * 0.13, re * 0.5, lash, 8); tip.position.set(s * re * 0.85, re * 0.45, re * 0.05); tip.rotation.z = -s * 1.0; g.add(tip);
      if (L.face === 'smirk') { const lidS = new THREE.Mesh(new THREE.SphereGeometry(re * 1.04, 24, 12, 0, TAU, 0, Math.PI * 0.42), skinM(L.skin)); lidS.scale.set(0.8, 1, 0.55); lidS.rotation.x = 0.25; g.add(lidS); }
    }
    const br = C(re * 0.11, re * 0.75, browM); br.rotation.z = Math.PI / 2 + s * (L.face === 'smirk' ? -0.25 : 0.12); br.position.set(s * re * 0.05, re * 1.32, re * 0.15); br.scale.z = 0.7; g.add(br);
  }
}
// Kopf leicht formen: Pausbacken, Kinn, flacher Hinterkopf
function sculptHead(geo, R) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const ny = y / R, nz = z / R;
    const low = Math.max(0, -ny), front = Math.max(0, nz);
    x *= 1 + 0.09 * low * (0.5 + front * 0.5) - 0.04 * Math.max(0, ny);
    z += R * 0.06 * low * front; if (nz < -0.3) z *= 0.94;
    if (ny < -0.75 && nz > 0) y -= R * 0.03 * front;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals(); return geo;
}

function faceCap(R, tex, wide = 1, th = 0.95) { const g = new THREE.SphereGeometry(R * 1.012, 40, 24, Math.PI / 2 - 1.05 * wide, 2.1 * wide, th, 1.25); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); }

function goggles(parent, R, y, z, tilt, frame = '#7a4a24', lens = '#5fd6ff') {
  const g = new THREE.Group(); g.position.set(0, y, z); g.rotation.x = tilt; parent.add(g);
  const band = TO(R * 1.02, R * 0.06, mat('#3a2a20', { r: 0.8 })); band.rotation.x = Math.PI / 2; band.scale.set(1, 1.05, 1); g.add(band);
  for (const s of [-1, 1]) { const f = CY(R * 0.3, R * 0.3, R * 0.2, mat(frame, { r: 0.35, m: 0.6 })); f.rotation.x = Math.PI / 2; f.position.set(s * R * 0.34, 0, R * 0.95); g.add(f); const l = S(R * 0.25, mat(lens, { r: 0.05, m: 0.3, cc: 1 })); l.scale.z = 0.45; l.position.set(s * R * 0.34, 0, R * 1.05); g.add(l); }
  return g;
}

// ---------- Figuren ----------
// Höhe etwa 2,6 Einheiten, Blick nach +z. Rückgabe mit drive() und stand().
export function makeRacer(def) {
  const L = def.look, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const P = { root, body, arms: [], legs: [], def };
  const animal = def.kind !== 'kid', robot = def.kind === 'robot';
  const Sk = robot ? mat(L.skin, { r: 0.3, m: 0.8 }) : skinM(L.skin);
  const shirt = robot ? mat(L.shirt, { r: 0.3, m: 0.5, cc: 0.6 }) : cloth(L.shirt || L.skin);
  const pants = cloth(L.pants || L.skin), shoe = plastic(L.shoes || L.skin), sole = mat(L.soles || '#ffffff', { r: 0.6 });
  const belly = L.belly ? skinM(L.belly) : null;
  const big = def.kind === 'bear' || def.kind === 'dino' ? 1.12 : def.kind === 'penguin' ? 1.05 : 1;

  // Beine
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.19 * big, 0.66, 0); body.add(hip);
    const leg = C(0.14 * big, 0.28, def.kind === 'penguin' ? Sk : animal && !L.pants ? Sk : pants); leg.position.y = -0.22; hip.add(leg);
    if (def.kind === 'penguin') { const ft = S(0.16, plastic(L.beak)); ft.scale.set(1.2, 0.4, 1.7); ft.position.set(0, -0.48, 0.1); hip.add(ft); }
    else if (def.kind === 'dino' || def.kind === 'bear') { const ft = S(0.19 * big, Sk); ft.scale.set(1.05, 0.7, 1.3); ft.position.set(0, -0.46, 0.06); hip.add(ft); for (let i = -1; i <= 1; i++) { const cl = S(0.045, mat(def.kind === 'dino' ? '#f3e6c4' : '#4a2a14', { r: 0.4 })); cl.position.set(i * 0.08, -0.48, 0.3); hip.add(cl); } }
    else { const sh1 = S(0.17, shoe); sh1.scale.set(1.05, 0.72, 1.55); sh1.position.set(0, -0.46, 0.07); hip.add(sh1); const tongue = rbox(0.14, 0.08, 0.16, 0.03, mat(L.soles || '#ffffff', { r: 0.6 })); tongue.position.set(0, -0.36, 0.13); tongue.rotation.x = -0.4; hip.add(tongue); for (let l = 0; l < 3; l++) { const lc = rbox(0.16, 0.025, 0.03, 0.01, mat('#ffffff', { r: 0.5 })); lc.position.set(0, -0.355 + l * 0.02, 0.1 + l * 0.04); lc.rotation.x = -0.4; hip.add(lc); } const so = CY(0.17, 0.17, 0.06, sole); so.scale.set(1.05, 1, 1.55); so.position.set(0, -0.56, 0.07); hip.add(so); }
    P.legs.push(hip);
  }
  // Rumpf
  const torso = new THREE.Group(); torso.position.y = 0.98; body.add(torso); P.torso = torso;
  let tor;
  if (robot) { tor = rbox(0.78, 0.66, 0.56, 0.16, shirt); const core = CY(0.12, 0.12, 0.05, mat(L.eyes, { e: 2.2 })); core.rotation.x = Math.PI / 2; core.position.set(0, 0.06, 0.29); torso.add(core); }
  else { tor = C(0.33 * big, 0.3, def.kind === 'kid' || L.shirt ? shirt : Sk); tor.scale.set(1.08, 1, 0.86); }
  torso.add(tor);
  if (belly && !L.shirt) { const b = S(0.3 * big, belly); b.scale.set(0.95, 1.15, 0.6); b.position.set(0, -0.04, 0.12 * big); torso.add(b); }
  if (L.overall) { const ov = C(0.345 * big, 0.12, cloth(L.pants)); ov.scale.set(1.08, 1, 0.88); ov.position.y = -0.14; torso.add(ov); const bib = rbox(0.4, 0.3, 0.06, 0.03, cloth(L.pants)); bib.position.set(0, 0.06, 0.3); torso.add(bib); for (const s of [-1, 1]) { const st = rbox(0.08, 0.5, 0.04, 0.02, cloth(L.pants)); st.position.set(s * 0.17, 0.22, 0.27); st.rotation.x = -0.25; torso.add(st); const bt = CY(0.035, 0.035, 0.03, mat('#ffd23d', { m: 0.8, r: 0.3 })); bt.rotation.x = Math.PI / 2; bt.position.set(s * 0.15, 0.17, 0.33); torso.add(bt); } }
  if (L.jacket) {
    const jm = cloth(L.jacket);
    for (const s of [-1, 1]) { const pnl = C(0.2, 0.32, jm); pnl.scale.set(0.9, 1, 0.95); pnl.position.set(s * 0.21, 0.02, 0.02); torso.add(pnl); const tr = rbox(0.05, 0.62, 0.04, 0.02, cloth(L.jacketTrim)); tr.position.set(s * 0.14, 0.0, 0.3); torso.add(tr); }
    const col = TO(0.25, 0.07, jm); col.rotation.x = Math.PI / 2 + 0.25; col.position.y = 0.3; torso.add(col);
    if (L.checker) { const ck = decal(0.12, 0.6, (c, w, h) => { for (let y = 0; y < 10; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#1d1f24' : '#ffffff'; c.fillRect(x * w / 2, y * h / 10, w / 2, h / 10); } }, 32); ck.position.set(-0.2, 0, 0.305); torso.add(ck); }
    if (L.jacket === '#e5242f') { const ck = decal(0.2, 0.12, (c, w, h) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#1d1f24' : '#ffffff'; c.fillRect(x * w / 4, y * h / 2, w / 4, h / 2); } }, 64); ck.position.set(-0.25, -0.22, 0.28); ck.rotation.y = -0.4; torso.add(ck); }
  }
  if (L.shirtLogo) { const lg = logoDecal(L.shirtLogo, 0.26, L.shirtLogo === 'star' ? '#ffd23d' : L.shirtLogo === 'heart' ? '#ff4fa3' : '#e5242f'); lg.position.set(0, 0.02, 0.3); torso.add(lg); }
  if (L.belt) { const bl = TO(0.34 * big, 0.05, mat(L.belt, { r: 0.6 })); bl.rotation.x = Math.PI / 2; bl.position.y = -0.2; torso.add(bl); for (const s of [-1, 1]) { const pch = rbox(0.14, 0.14, 0.08, 0.03, mat(L.belt, { r: 0.6 })); pch.position.set(s * 0.26, -0.24, 0.22); pch.rotation.y = s * 0.6; torso.add(pch); } const bk = rbox(0.12, 0.09, 0.04, 0.02, mat('#d9a441', { m: 0.8, r: 0.3 })); bk.position.set(0, -0.2, 0.36); torso.add(bk); }
  if (L.scarf) { const sc = TO(0.24 * big, 0.08, cloth(L.scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = 0.33; torso.add(sc); const tail = C(0.07, 0.34, cloth(L.scarf)); tail.position.set(0.2, 0.2, -0.24); tail.rotation.set(0.9, 0, -0.8); torso.add(tail); P.scarf = tail; }
  // Arme (Schultergelenk, Ellbogen)
  const sleeve = robot ? mat('#8a96a3', { r: 0.3, m: 0.8 }) : L.jacket ? cloth(L.jacket) : L.shirt && def.kind !== 'bear' ? cloth(L.shirt) : Sk;
  const handM = L.gloves ? cloth(L.gloves) : robot ? mat('#3a3f4a', { r: 0.4, m: 0.6 }) : Sk;
  for (const s of [-1, 1]) {
    const shd = new THREE.Group(); shd.position.set(s * 0.4 * big, 1.2, 0); body.add(shd);
    const up = C(0.1 * big, 0.2, sleeve); up.position.y = -0.14; shd.add(up);
    const el = new THREE.Group(); el.position.y = -0.3; shd.add(el);
    const lo = C(0.09 * big, 0.18, def.kind === 'kid' && !L.jacket ? Sk : sleeve); lo.position.y = -0.12; el.add(lo);
    const hand = new THREE.Group(); hand.position.y = -0.3; el.add(hand); shd.hand = hand;
    const palm = S(0.1 * big, handM); palm.scale.set(1.05, 1.0, 0.75); hand.add(palm);
    if (!robot && def.kind !== 'penguin') { shd.fingers = []; for (let f = 0; f < 4; f++) { const fg = C(0.028 * big, 0.06, handM); fg.position.set((f - 1.5) * 0.045 * big, -0.1 * big, 0.02); fg.rotation.x = 0.35; hand.add(fg); shd.fingers.push(fg); } }
    if (L.gloves) { const cuff = CY(0.1, 0.1, 0.06, cloth(L.jacketTrim || L.gloves)); cuff.position.y = -0.21; el.add(cuff); }
    const thumb = C(0.034, 0.06, handM); thumb.position.set(-s * 0.08, -0.27, 0.05); thumb.rotation.z = s * 0.6; el.add(thumb); shd.thumb = thumb;
    shd.el = el; shd.rotation.z = s * 0.15; P.arms.push(shd);
  }
  // Kopf
  const neck = new THREE.Group(); neck.position.y = 1.36; body.add(neck); P.head = neck;
  const R = def.kind === 'kid' ? 0.56 : 0.55 * big;
  const head = new THREE.Group(); head.position.y = R * 0.92; neck.add(head);
  const skull = sh(new THREE.Mesh(def.kind === 'kid' ? sculptHead(new THREE.SphereGeometry(R, 48, 36), R) : new THREE.SphereGeometry(R, 48, 36), robot ? mat(L.skin, { r: 0.25, m: 0.85, cc: 0.5 }) : Sk)); skull.scale.set(1.04, 0.96, 1); head.add(skull);
  const ft = faceTex(L, animal && !robot);
  if (def.kind === 'kid') {
    head.add(faceCap(R, ft)); addEyes(head, R, L, { ex: 0.38, ey: -0.06, size: 0.31 });
    for (const s of [-1, 1]) { const ear = S(R * 0.17, Sk); ear.scale.set(0.6, 1, 0.8); ear.position.set(s * R * 1.0, -R * 0.05, 0); head.add(ear); }
    const nose = S(R * 0.07, skinM(new THREE.Color(L.skin).multiplyScalar(0.93).getStyle())); nose.position.set(0, -R * 0.15, R * 0.99); head.add(nose);
    buildHair(head, R, L);
    if (L.earring) for (const s of [-1, 1]) { const ring = TO(R * 0.07, R * 0.018, mat('#ffc61a', { m: 1, r: 0.2 })); ring.position.set(s * R * 1.02, -R * 0.32, 0.02); head.add(ring); }
    if (L.headphones) { const band = TO(R * 1.06, R * 0.06, plastic('#1d1f24'), Math.PI); band.position.y = 0.04; head.add(band); for (const s of [-1, 1]) { const cup = CY(R * 0.28, R * 0.28, R * 0.2, plastic('#1d1f24')); cup.rotation.z = Math.PI / 2; cup.position.set(s * R * 1.05, 0, 0); head.add(cup); const ring = TO(R * 0.2, R * 0.05, plastic(L.jacket)); ring.rotation.y = Math.PI / 2; ring.position.set(s * R * 1.16, 0, 0); head.add(ring); } }
    if (L.goggles === 'neck') { const g = goggles(neck, 0.34, 0.06, 0.02, 0.35, '#3a3f4a', '#5fd6ff'); g.scale.set(1, 0.9, 1); }
  } else if (def.kind === 'dino') {
    skull.scale.set(0.92, 0.9, 0.95);
    addEyes(head, R * 0.92, L, { ex: 0.37, ey: 0.45, size: 0.28, animal: true });
    const snout = S(R * 0.78, Sk, 36, 24); snout.scale.set(0.82, 0.42, 1.55); snout.position.set(0, -R * 0.26, R * 0.92); head.add(snout);
    const jaw = S(R * 0.66, skinM(L.belly)); jaw.scale.set(0.8, 0.32, 1.45); jaw.position.set(0, -R * 0.6, R * 0.85); head.add(jaw);
    const mouth = S(R * 0.55, mat('#9a2a2a', { r: 0.6 })); mouth.scale.set(0.78, 0.26, 1.35); mouth.position.set(0, -R * 0.47, R * 0.95); head.add(mouth);
    const tongue = S(R * 0.24, mat('#ff7b8a', { r: 0.5 })); tongue.scale.set(1.2, 0.35, 1); tongue.position.set(0, -R * 0.52, R * 1.3); head.add(tongue);
    const toothM = mat('#ffffff', { r: 0.3 });
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.2, tooth = CO(R * 0.045, R * 0.11, toothM, 8); tooth.rotation.x = Math.PI; tooth.position.set(Math.sin(a) * R * 0.55, -R * 0.42, R * 0.95 + Math.cos(a) * R * 0.62); head.add(tooth); }
    for (const s of [-1, 1]) { const nos = S(R * 0.045, mat('#2a3a1a')); nos.position.set(s * R * 0.14, -R * 0.1, R * 2.05); head.add(nos); const brow = S(R * 0.2, Sk); brow.scale.set(1.2, 0.5, 0.8); brow.position.set(s * R * 0.32, R * 0.62, R * 0.62); head.add(brow); }
    const spotM = skinM(new THREE.Color(L.skin).multiplyScalar(0.72).getStyle());
    for (const [x, y, z, r] of [[0.5, 0.3, -0.6, 0.12], [-0.55, 0.2, -0.55, 0.1], [0.3, -0.2, 1.4, 0.08], [-0.25, -0.15, 1.5, 0.07], [0.65, -0.1, 0.2, 0.09], [-0.7, 0.05, 0.1, 0.1]]) { const sp = S(R * r, spotM, 12, 8); sp.scale.y = 0.4; const d = new THREE.Vector3(x, y, z); sp.position.copy(d); sp.position.multiplyScalar(R); sp.lookAt(d.multiplyScalar(R * 3)); sp.rotateX(Math.PI / 2); head.add(sp); }
    const spk = plastic(L.spikes);
    for (let i = 0; i < 5; i++) { const sp = CO(R * 0.2 * (1 - i * 0.12), R * 0.55 * (1 - i * 0.1), spk); const a = -0.5 + i * 0.42; sp.position.set(0, Math.cos(a) * R * 0.95, -Math.sin(a) * R * 0.95); sp.rotation.x = -a; head.add(sp); }
    for (const s of [-1, 1]) { const sp = CO(R * 0.16, R * 0.4, spk); sp.position.set(s * R * 0.7, R * 0.5, -R * 0.3); sp.rotation.set(-0.5, 0, -s * 0.9); head.add(sp); }
    goggles(head, R * 0.95, R * 0.62, -R * 0.05, -0.6, '#7a4a24', '#5fd6ff');
    // Rückenzacken und Schwanz
    for (let i = 0; i < 4; i++) { const sp = CO(0.1, 0.24, spk); sp.position.set(0, 1.25 - i * 0.18, -0.33 - i * 0.02); sp.rotation.x = -1.2; body.add(sp); }
    const tail = new THREE.Group(); tail.position.set(0, 0.72, -0.3); body.add(tail); P.tail = tail;
    let tz = 0, tr = 0.22; for (let i = 0; i < 6; i++) { const seg = S(tr, Sk); seg.position.set(0, -i * 0.06, -tz); tail.add(seg); if (i % 2 === 0) { const sp = CO(tr * 0.55, tr * 1.1, spk); sp.position.set(0, -i * 0.06 + tr * 0.9, -tz); sp.rotation.x = -0.4; tail.add(sp); } tz += tr * 1.1; tr *= 0.82; }
  } else if (def.kind === 'fox' || def.kind === 'bear') {
    head.add(faceCap(R, ft, 0.95));
    const fox = def.kind === 'fox'; addEyes(head, R, L, { ex: 0.34, ey: 0.1, size: fox ? 0.25 : 0.2, animal: true });
    const muz = S(R * (fox ? 0.48 : 0.45), skinM(L.belly)); muz.scale.set(fox ? 1.15 : 1.25, fox ? 0.72 : 0.8, fox ? 1.0 : 0.75); muz.position.set(0, -R * 0.36, R * 0.74); head.add(muz);
    if (fox) { for (const s of [-1, 1]) { const ch = S(R * 0.38, skinM(L.belly)); ch.scale.set(1, 0.7, 0.6); ch.position.set(s * R * 0.48, -R * 0.38, R * 0.55); head.add(ch); } }
    const nose = S(R * 0.11, mat('#1d1410', { r: 0.25, cc: 0.6 })); nose.scale.set(1.3, 0.85, 1); nose.position.set(0, -R * 0.2, R * (fox ? 1.18 : 1.08)); head.add(nose);
    const mouth = S(R * 0.22, mat('#7a1f1f', { r: 0.6 })); mouth.scale.set(1.15, 0.55, 0.5); mouth.position.set(0, -R * 0.54, R * (fox ? 1.04 : 0.98)); head.add(mouth);
    const tg = S(R * 0.12, mat('#ff7b8a')); tg.scale.set(1.2, 0.5, 0.6); tg.position.set(0, -R * 0.6, R * (fox ? 1.08 : 1.02)); head.add(tg);
    for (const s of [-1, 1]) {
      if (fox) { const ear = CO(R * 0.32, R * 0.7, Sk, 16); ear.position.set(s * R * 0.58, R * 0.88, -R * 0.05); ear.rotation.z = -s * 0.35; head.add(ear); const inn = CO(R * 0.2, R * 0.48, skinM(L.belly), 16); inn.position.set(s * R * 0.56, R * 0.84, R * 0.05); inn.rotation.z = -s * 0.35; head.add(inn); const tip = CO(R * 0.12, R * 0.22, skinM('#3a2010'), 12); tip.position.set(s * R * 0.75, R * 1.28, -R * 0.05); tip.rotation.z = -s * 0.35; head.add(tip); }
      else { const ear = S(R * 0.28, Sk); ear.scale.set(1, 1, 0.6); ear.position.set(s * R * 0.72, R * 0.72, -R * 0.05); head.add(ear); const inn = S(R * 0.16, skinM(L.belly)); inn.scale.set(1, 1, 0.5); inn.position.set(s * R * 0.72, R * 0.72, R * 0.06); head.add(inn); }
    }
    if (fox) { // Haarbüschel und Schwanz
      for (let i = 0; i < 3; i++) { const tf = CO(R * 0.16, R * 0.45, Sk, 10); tf.position.set((i - 1) * R * 0.2, R * 0.92, R * 0.35); tf.rotation.set(0.6, 0, (i - 1) * 0.4); head.add(tf); }
      goggles(head, R * 1.0, R * 0.46, 0, -0.4, '#5a3a8a', '#c9a8ff');
      const tail = new THREE.Group(); tail.position.set(0, 0.62, -0.25); body.add(tail); P.tail = tail;
      const tm = S(0.32, Sk); tm.scale.set(0.8, 0.8, 1.6); tm.position.set(0, 0.1, -0.45); tm.rotation.x = 0.5; tail.add(tm);
      const tt = S(0.22, skinM(L.belly)); tt.scale.set(0.9, 0.9, 1.2); tt.position.set(0, 0.42, -0.9); tt.rotation.x = 0.6; tail.add(tt);
    } else {
      const capM = cloth(L.cap); const cp = S(R * 1.02, capM, 32, 16); cp.geometry = new THREE.SphereGeometry(R * 1.03, 32, 16, 0, TAU, 0, Math.PI * 0.42); cp.position.y = R * 0.1; head.add(cp);
      const brim = CY(R * 0.5, R * 0.5, R * 0.06, capM, 24); brim.scale.set(1, 1, 0.75); brim.position.set(0, R * 0.42, -R * 0.82); brim.rotation.x = -0.2; head.add(brim);
    }
  } else if (def.kind === 'penguin') {
    skull.scale.set(1.05, 1, 1);
    head.add(faceCap(R, ft, 0.95)); addEyes(head, R, L, { ex: 0.31, ey: -0.06, size: 0.24, animal: true });
    const beak = CO(R * 0.24, R * 0.45, plastic(L.beak), 16); beak.rotation.x = Math.PI / 2; beak.position.set(0, -R * 0.25, R * 1.1); head.add(beak);
    const capM = cloth(L.cap); const cp = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 32, 16, 0, TAU, 0, Math.PI * 0.36), capM); sh(cp); cp.position.y = R * 0.05; head.add(cp);
    for (const s of [-1, 1]) { const flap = S(R * 0.3, capM); flap.scale.set(0.4, 1, 0.8); flap.position.set(s * R * 0.95, -R * 0.2, -R * 0.05); head.add(flap); }
    goggles(head, R * 1.04, R * 0.5, 0, -0.45, '#3a3f4a', '#5fd6ff');
  } else if (robot) {
    const visor = faceCap(R, ft, 0.95); head.add(visor);
    for (const s of [-1, 1]) { const ear = CY(R * 0.22, R * 0.22, R * 0.2, mat(L.shirt, { r: 0.3, m: 0.5, cc: 0.6 })); ear.rotation.z = Math.PI / 2; ear.position.set(s * R * 1.02, 0, 0); head.add(ear); }
    const ant = CY(0.025, 0.025, 0.35, mat('#8a96a3', { m: 0.9, r: 0.3 })); ant.position.y = R + 0.15; head.add(ant);
    const bulb = S(0.08, mat(L.eyes, { e: 2.5 })); bulb.position.y = R + 0.34; head.add(bulb); P.bulb = bulb;
    const stripe = TO(R * 1.0, R * 0.05, mat(L.shirt, { r: 0.3, m: 0.5 })); stripe.rotation.y = Math.PI / 2; head.add(stripe);
  }
  if (def.kind !== 'kid' && def.kind !== 'robot' && def.kind !== 'dino' && L.scarf == null && def.kind === 'fox') {} // Platzhalter für spätere Accessoires

  if (def.acc) islanderGear(def, P, head, neck, R, L, torso, body);
  // Posen
  const [aL, aR] = P.arms, [lL, lR] = P.legs;
  P.drive = (t, steer = 0, mood = 0) => {
    body.position.y = 0; body.rotation.set(0, 0, 0);
    lL.rotation.set(-1.4, 0, 0.12); lR.rotation.set(-1.4, 0, -0.12);
    aL.rotation.set(-1.1, 0, -0.32 - steer * 0.28); aR.rotation.set(-1.1, 0, 0.32 - steer * 0.28); aL.el.rotation.set(-0.5, 0, 0); aR.el.rotation.set(-0.5, 0, 0);
    neck.rotation.set(0, -steer * 0.35, steer * 0.12);
    if (mood > 0) { aR.rotation.set(-2.9, 0, 0.3); aR.el.rotation.set(0, 0, 0); neck.rotation.x = -0.15; }
    if (P.tail) P.tail.rotation.y = Math.sin(t * 6) * 0.3;
    if (P.scarf) P.scarf.rotation.z = -0.8 + Math.sin(t * 14) * 0.25;
    if (P.bulb) P.bulb.material.emissiveIntensity = 1.8 + Math.sin(t * 6) * 0.8;
  };
  P.stand = (t = 0) => {
    lL.rotation.set(0.05, 0, 0.08); lR.rotation.set(-0.05, 0, -0.08); neck.rotation.set(0.04, 0.1, 0.05);
    aL.rotation.set(0, 0, -0.25); aR.rotation.set(0, 0, 0.25); aL.el.rotation.set(-0.2, 0, 0); aR.el.rotation.set(-0.2, 0, 0);
    const p = L.pose;
    if (p === 'fist') { aR.rotation.set(-0.3, 0, 2.3); aR.el.rotation.set(-1.9, 0, 0); aL.rotation.set(-0.6, 0, -0.5); aL.el.rotation.set(-1.5, 0, 0); }
    else if (p === 'thumb') { aR.rotation.set(-1.2, 0, 0.5); aR.el.rotation.set(-1.0, 0, 0); aR.thumb.rotation.z = 0; aR.thumb.position.y = -0.18; }
    else if (p === 'peace' || p === 'wave') { aR.rotation.set(-0.2, 0, 2.6); aR.el.rotation.set(-0.4, 0, 0); }
    else if (p === 'cross') { aL.rotation.set(-1.25, 0, 0.6); aR.rotation.set(-1.15, 0, -0.6); aL.el.rotation.set(-1.4, 0, 0); aR.el.rotation.set(-1.5, 0, 0); neck.rotation.set(-0.05, -0.2, 0.12); }
    if (P.tail) P.tail.rotation.y = 0.5;
  };
  P.stand();
  // Animationen für die Party (gleiche Zustände wie die alten Inselfiguren)
  P.anim = (t, st = 'idle') => {
    body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); body.scale.set(1, 1, 1);
    lL.rotation.set(0, 0, 0.06); lR.rotation.set(0, 0, -0.06); neck.rotation.set(0, 0, 0);
    aL.rotation.set(0, 0, -0.18); aR.rotation.set(0, 0, 0.18); aL.el.rotation.set(-0.15, 0, 0); aR.el.rotation.set(-0.15, 0, 0);
    if (st === 'walk' || st === 'run') { const f = st === 'run' ? 16 : 12, w = Math.sin(t * f); body.position.y = Math.abs(Math.cos(t * f)) * 0.1; lL.rotation.x = w * 0.75; lR.rotation.x = -w * 0.75; aL.rotation.x = -w * 0.8; aR.rotation.x = w * 0.8; aL.el.rotation.x = -0.6; aR.el.rotation.x = -0.6; body.rotation.z = w * 0.04; neck.rotation.y = w * 0.05; }
    else if (st === 'happy') { const p = (t * 2.2) % 1, j = Math.sin(p * Math.PI); body.position.y = j * 0.9; lL.rotation.x = lR.rotation.x = -j * 0.6; aL.rotation.set(0, 0, -2.6); aR.rotation.set(0, 0, 2.6); aL.el.rotation.x = aR.el.rotation.x = 0; neck.rotation.x = -0.2; }
    else if (st === 'sad') { body.scale.set(1, 0.97, 1); neck.rotation.set(0.5, Math.sin(t * 1.5) * 0.15, 0); aL.rotation.set(0.1, 0, -0.05); aR.rotation.set(0.1, 0, 0.05); body.rotation.x = 0.08; }
    else if (st === 'spin') { body.rotation.y = t * 10; aL.rotation.z = -1.4; aR.rotation.z = 1.4; }
    else if (st === 'pose') { P.stand(t); }
    else { const b = Math.sin(t * 2.6); body.scale.set(1 + b * 0.012, 1 - b * 0.012, 1 + b * 0.012); neck.rotation.set(Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.6) * 0.2, 0); aL.rotation.z = -0.18 - b * 0.03; aR.rotation.z = 0.18 + b * 0.03; }
    if (P.tail) P.tail.rotation.y = Math.sin(t * 4) * 0.35;
    if (P.bulb) P.bulb.material.emissiveIntensity = 1.8 + Math.sin(t * 6) * 0.8;
  };
  return P;
}

// Ausrüstung der Inselabenteurer: Hüte, Helme, Werkzeug (Kopf hat Radius R, Gesicht zeigt nach +z)
function islanderGear(def, P, head, neck, R, L, torso, body) {
  const hr = (m, x, y, z) => { m.position.set(x, y, z); head.add(m); return m; };
  const gold = mat('#f2b705', { m: 0.9, r: 0.25 }), brass = mat('#c98a2a', { m: 0.95, r: 0.22 });
  const handR = P.arms[1].hand;
  switch (def.acc) {
    case 'captain': {
      const felt = cloth('#1f2a4a');
      const brim = hr(CY(R * 1.32, R * 1.32, R * 0.07, felt, 3), 0, R * 0.78, -R * 0.04); brim.rotation.y = Math.PI; brim.scale.set(1, 1, 0.92);
      const crown = hr(CY(R * 0.66, R * 0.82, R * 0.62, felt, 32), 0, R * 1.1, -R * 0.04);
      hr(CY(R * 0.84, R * 0.84, R * 0.11, gold, 32), 0, R * 0.86, -R * 0.04);
      const badge = hr(S(R * 0.12, gold), 0, R * 1.1, R * 0.7); badge.scale.z = 0.4;
      const feather = hr(CO(R * 0.12, R * 1.25, mat('#ffffff', { r: 0.7, sheen: 0.6 }), 12), R * 0.62, R * 1.45, -R * 0.2); feather.rotation.set(-0.3, 0, -0.7);
      for (let i = 0; i < 3; i++) { const b = S(0.045, gold); b.position.set(0.11, 0.18 - i * 0.16, 0.33); torso.add(b); }
      const comp = CY(0.09, 0.09, 0.035, brass); comp.rotation.x = Math.PI / 2; comp.position.set(0, -0.1, 0.06); handR.add(comp);
      const glass = CY(0.075, 0.075, 0.005, mat('#e8f4ff', { r: 0.05, cc: 1 })); glass.rotation.x = Math.PI / 2; glass.position.set(0, -0.1, 0.08); handR.add(glass);
      break;
    }
    case 'diver': {
      hr(new THREE.Mesh(new THREE.SphereGeometry(R * 1.42, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#d8f2ff', transmission: 0.6, transparent: true, opacity: 0.28, roughness: 0.03, clearcoat: 1, depthWrite: false })), 0, 0, 0);
      const ring = hr(TO(R * 0.95, R * 0.13, brass), 0, 0, R * 1.0); ring.scale.set(1, 1, 0.6);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, bolt = S(R * 0.06, brass); bolt.position.set(Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95, R * 1.08); head.add(bolt); }
      const collar = CY(0.5, 0.56, 0.2, brass, 32); collar.position.y = 0.36; torso.add(collar);
      for (const sx of [-1, 1]) { const tank = C(0.15, 0.48, mat('#e5242f', { r: 0.3, m: 0.4, cc: 0.8 })); tank.position.set(sx * 0.15, 0.02, -0.4); torso.add(tank); const vt = CY(0.04, 0.04, 0.12, brass); vt.position.set(sx * 0.15, 0.42, -0.4); torso.add(vt); }
      const hose = TO(0.28, 0.03, mat('#2a2d33', { r: 0.5 }), Math.PI); hose.position.set(0.25, 0.35, -0.2); hose.rotation.set(0, Math.PI / 2, 0.4); torso.add(hose);
      break;
    }
    case 'chef': {
      const white = cloth('#ffffff');
      hr(CY(R * 0.78, R * 0.82, R * 0.42, white, 32), 0, R * 0.95, -R * 0.05);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; hr(S(R * 0.42, white), Math.cos(a) * R * 0.42, R * 1.45, Math.sin(a) * R * 0.42 - R * 0.05); }
      hr(S(R * 0.5, white), 0, R * 1.6, -R * 0.05);
      const gl = mat('#2a2a2a', { m: 0.7, r: 0.3 });
      for (const sx of [-1, 1]) { const r2 = hr(TO(R * 0.2, R * 0.03, gl), sx * R * 0.38, -R * 0.06, R * 1.02); r2.scale.set(1, 0.85, 1); }
      hr(C(R * 0.02, R * 0.14, gl), 0, -R * 0.04, R * 1.04).rotation.z = Math.PI / 2;
      for (let i = 0; i < 2; i++) { const b = S(0.045, mat('#3d4a5c', { r: 0.4 })); b.position.set(0.12, 0.12 - i * 0.18, 0.34); torso.add(b); }
      const ladle = new THREE.Group(); ladle.position.set(0, -0.12, 0.05); handR.add(ladle); const stick = CY(0.02, 0.02, 0.6, mat('#7a4f2a', { r: 0.6 })); stick.position.y = -0.2; ladle.add(stick); const cup = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#c9d2da', { m: 1, r: 0.2, ds: true })); cup.position.y = -0.5; ladle.add(cup);
      break;
    }
    case 'explorer': {
      const hm = mat(L.hair, { r: 0.38, sheen: 0.5, rim: 0.6 });
      for (const sx of [-1, 1]) hr(S(R * 0.36, hm), sx * R * 0.95, -R * 0.35, -R * 0.25);
      const kh = cloth('#e8dcb0');
      hr(new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 36, 18, 0, TAU, 0, Math.PI / 2), kh), 0, R * 0.42, -R * 0.02).castShadow = true;
      hr(CY(R * 1.55, R * 1.55, R * 0.06, kh, 40), 0, R * 0.44, -R * 0.02);
      hr(CY(R * 1.13, R * 1.13, R * 0.13, cloth('#7a5a2a'), 36), 0, R * 0.52, -R * 0.02);
      const bino = new THREE.Group(); for (const sx of [-1, 1]) { const c2 = CY(0.07, 0.08, 0.2, mat('#2a2a2a', { r: 0.4, m: 0.3 })); c2.rotation.x = Math.PI / 2; c2.position.x = sx * 0.09; bino.add(c2); const lens = CY(0.06, 0.06, 0.01, mat('#5fd6ff', { r: 0.05, cc: 1 })); lens.rotation.x = Math.PI / 2; lens.position.set(sx * 0.09, 0, 0.105); bino.add(lens); }
      bino.position.set(0, 0.0, 0.36); torso.add(bino); const strap = TO(0.3, 0.015, mat('#5a3418', { r: 0.7 })); strap.rotation.x = Math.PI / 2 + 0.3; strap.position.set(0, 0.18, 0.05); torso.add(strap);
      break;
    }
    case 'bolt': {
      const panel = rbox(0.36, 0.22, 0.04, 0.02, plastic('#f4b400')); panel.position.set(0, 0.12, 0.3); torso.add(panel);
      for (let i = 0; i < 3; i++) { const l = S(0.03, mat(['#ff5f5f', '#7dfcff', '#9fff7a'][i], { e: 2 })); l.position.set(-0.1 + i * 0.1, 0.12, 0.33); torso.add(l); }
      break;
    }
    case 'witch': {
      const hm = mat(L.hair, { r: 0.35, sheen: 0.6, an: 0.7, rim: 0.6 });
      for (const sx of [-1, 1]) { const lk = C(R * 0.2, R * 1.0, hm); lk.position.set(sx * R * 0.85, -R * 0.75, -R * 0.15); lk.rotation.z = sx * 0.12; head.add(lk); }
      const back = C(R * 0.6, R * 0.9, hm); back.position.set(0, -R * 0.75, -R * 0.55); head.add(back);
      const felt = cloth('#4b2a85');
      hr(CY(R * 1.6, R * 1.6, R * 0.06, felt, 40), 0, R * 0.68, 0);
      const cone = new THREE.ConeGeometry(R * 0.85, R * 2.2, 32, 10); cone.translate(0, R * 1.1, 0); const pa = cone.attributes.position; for (let i = 0; i < pa.count; i++) { const t = pa.getY(i) / (R * 2.2); pa.setX(i, pa.getX(i) + t * t * R * 0.7); } cone.computeVertexNormals();
      hr(sh(new THREE.Mesh(cone, cloth('#6a3fb5'))), 0, R * 0.7, 0);
      hr(CY(R * 0.87, R * 0.87, R * 0.16, gold, 32), 0, R * 0.8, 0);
      const starM = mat('#ffd23d', { e: 1.2 }); for (const [x, y, z] of [[0.2, 1.3, 0.6], [-0.35, 1.6, 0.4], [0.5, 2.0, 0.2]]) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(R * 0.11), starM); st.position.set(x * R, y * R, z * R); head.add(st); }
      const wand = CY(0.022, 0.028, 0.6, mat('#5a3418', { r: 0.5 })); wand.position.set(0, -0.2, 0.06); wand.rotation.x = 0.4; handR.add(wand);
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), mat('#fff2a0', { e: 2.5 })); tip.position.set(0, -0.47, 0.18); handR.add(tip); P.bulb = tip;
      break;
    }
    case 'surfer': {
      const gl = mat('#1a1a2a', { r: 0.1, m: 0.6, cc: 1 });
      for (const sx of [-1, 1]) { const l = hr(CY(R * 0.22, R * 0.22, R * 0.04, gl, 24), sx * R * 0.37, -R * 0.02, R * 1.0); l.rotation.x = Math.PI / 2; }
      hr(C(R * 0.025, R * 0.15, gl), 0, R * 0.04, R * 1.04).rotation.z = Math.PI / 2;
      for (const sx of [-1, 1]) { const arm = hr(C(R * 0.02, R * 0.7, gl), sx * R * 0.82, -R * 0.0, R * 0.55); arm.rotation.x = Math.PI / 2; }
      const flM = mat('#ffe14d', { r: 0.6 }); for (const [x, y] of [[-0.17, 0.12], [0.15, -0.06], [0.2, 0.2], [-0.12, -0.16]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.055, 5), flM); f.position.set(x, y, 0.31); torso.add(f); }
      const board = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.5, 8, 18), plastic('#2fc4b2'))); board.scale.z = 0.14; board.position.set(0, 0.2, -0.45); board.rotation.z = 0.3; torso.add(board);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.7, 0.3), plastic('#ffffff')); board.add(stripe);
      break;
    }
    case 'flora': {
      const hm = mat(L.hair, { r: 0.38, sheen: 0.5, an: 0.7, rim: 0.6 });
      for (const sx of [-1, 1]) { let y = -R * 0.3, z = -R * 0.3; for (let i = 0; i < 6; i++) { const b = S(R * (0.17 - i * 0.012), hm, 16, 12); b.position.set(sx * R * 0.82, y, z); head.add(b); y -= R * 0.16; z += R * 0.02; } const tie = S(R * 0.09, mat('#ff6fa8', { r: 0.5 })); tie.position.set(sx * R * 0.82, y, z); head.add(tie); }
      const cols = ['#ff6fa8', '#ffe14d', '#ffffff', '#b98bff', '#ff8a3d'];
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, x = Math.sin(a) * R * 1.08, z = Math.cos(a) * R * 1.08 - R * 0.06, y = R * 0.5;
        const fl = new THREE.Group(); fl.position.set(x, y, z); fl.lookAt(new THREE.Vector3(x * 2, y + R, z * 2)); head.add(fl);
        for (let k = 0; k < 5; k++) { const pt = S(R * 0.1, mat(cols[i % 5], { r: 0.6, sheen: 0.4 }), 10, 8); pt.scale.set(1, 0.4, 1.4); const b2 = k / 5 * TAU; pt.position.set(Math.cos(b2) * R * 0.11, 0, Math.sin(b2) * R * 0.11); pt.rotation.y = -b2; fl.add(pt); }
        const ctr = S(R * 0.07, mat('#ffd23d', { r: 0.5 }), 10, 8); ctr.position.y = R * 0.02; fl.add(ctr);
        const leaf = S(R * 0.06, mat('#3a8a3a', { r: 0.6 }), 10, 8); leaf.scale.set(0.6, 0.3, 1.6); leaf.position.set(R * 0.1, -R * 0.02, R * 0.08); fl.add(leaf); }
      const can = new THREE.Group(); can.position.set(0, -0.15, 0.08); handR.add(can); const body2 = CY(0.1, 0.12, 0.22, mat('#4caf50', { m: 0.6, r: 0.35 })); can.add(body2); const sp = CY(0.02, 0.03, 0.3, mat('#4caf50', { m: 0.6, r: 0.35 })); sp.position.set(0, 0.05, 0.18); sp.rotation.x = 1.1; can.add(sp);
      break;
    }
  }
}

function buildHair(head, R, L) {
  const hm = mat(L.hair, { r: 0.38, sheen: 0.5, an: 0.7, rim: 0.6 });
  const vol = L.hairStyle === 'ponytail' || L.hairStyle === 'buns' ? 1.1 : 1.05; const cap = new THREE.Mesh(new THREE.SphereGeometry(R * vol, 36, 20, 0, TAU, 0, Math.PI * 0.55), hm); sh(cap); cap.rotation.x = vol > 1.06 ? -0.18 : -0.32; cap.position.set(0, R * 0.04, -R * 0.06); head.add(cap);
  const back = S(R * 0.98, hm); back.scale.set(1.02, 0.9, 0.9); back.position.set(0, -R * 0.08, -R * 0.2); head.add(back);
  // Gebogene, spitz zulaufende Strähne: wächst entlang d und biegt sich zur Richtung b
  const tuft = (x, y, z, len = 0.5, rad = 0.2, base = 0.86, bend = 0.45, bx = 0, by = -1, bz = 0.2) => {
    const L2 = R * len, g = new THREE.ConeGeometry(R * rad, L2, 12, 10); g.translate(0, L2 / 2, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / L2; p.setZ(i, p.getZ(i) * (1 - t * 0.3) + bend * L2 * t * t); p.setX(i, p.getX(i) * (1 + 0.25 * Math.sin(t * Math.PI))); } g.computeVertexNormals();
    const d = new THREE.Vector3(x, y, z).normalize(), bv = new THREE.Vector3(bx, by, bz); bv.sub(d.clone().multiplyScalar(bv.dot(d))); if (bv.lengthSq() < 1e-4) bv.set(0, 0, 1).sub(d.clone().multiplyScalar(d.z)); bv.normalize();
    const X = new THREE.Vector3().crossVectors(d, bv), m4 = new THREE.Matrix4().makeBasis(X, d, bv);
    const t2 = sh(new THREE.Mesh(g, hm)); t2.quaternion.setFromRotationMatrix(m4); t2.position.copy(d).multiplyScalar(R * base); head.add(t2); return t2;
  };
  const bangs = (n, up = 0.35, len = 0.45, bend = 0.6) => { for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * 1.5; tuft(x, up + 0.25 - Math.abs(x) * 0.25, 1, len, 0.24, 0.8, 1.1, x * 0.3, -1, 0.25); } };
  if (L.hairStyle === 'spiky') {
    for (let i = 0; i < 6; i++) { const x = (i / 5 - 0.5) * 1.6; tuft(x, 0.15, 1, 0.5, 0.2, 0.82, 0.5, x, 0.6, 0.3); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tuft(s, 0.15 - i * 0.28, -0.2 - i * 0.35, 0.42, 0.22, 0.88, 0.7, s * 0.3, -1, -0.3);
    for (let i = 0; i < 5; i++) tuft((i / 4 - 0.5) * 1.5, 0.05 - Math.abs(i - 2) * 0.12, -1, 0.45, 0.24, 0.88, 0.6, (i / 4 - 0.5), -1, -0.2);
  } else if (L.hairStyle === 'ponytail') {
    for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * 1.7; tuft(x, 0.75 - Math.abs(x) * 0.3, 1, 0.55, 0.3, 0.78, 1.2, x * 0.8 + 0.5, -1, 0.3); }
    for (const s of [-1, 1]) { const lk = C(R * 0.13, R * 0.7, hm); lk.position.set(s * R * 0.9, -R * 0.45, R * 0.28); lk.rotation.z = s * 0.12; head.add(lk); }
    const tie = TO(R * 0.13, R * 0.05, mat(L.bow || '#1d1f24', { r: 0.6 })); tie.position.set(R * 0.35, R * 0.75, -R * 0.62); tie.rotation.x = 0.8; head.add(tie);
    const bow = S(R * 0.16, mat(L.bow || '#1d1f24', { r: 0.6 })); bow.scale.set(1.6, 0.8, 0.5); bow.position.set(R * 0.35, R * 0.86, -R * 0.62); head.add(bow);
    let x = R * 0.25, y = R * 0.68, z = -R * 0.85, r = R * 0.34;
    for (let i = 0; i < 12; i++) { const s = S(r, hm, 18, 12); s.position.set(x, y, z); head.add(s); x += R * 0.06; y -= R * 0.13; z -= R * (0.12 - i * 0.02); r *= 0.92; }
  } else if (L.hairStyle === 'buns') {
    bangs(5, 0.45, 0.45);
    for (const s of [-1, 1]) { const bn = S(R * 0.36, hm); bn.position.set(s * R * 0.68, R * 0.78, -R * 0.15); head.add(bn); const band = TO(R * 0.24, R * 0.05, plastic('#ffffff')); band.position.set(s * R * 0.58, R * 0.66, -R * 0.12); band.rotation.set(Math.PI / 2, 0, s * 0.8); head.add(band); const lk = C(R * 0.11, R * 0.6, hm); lk.position.set(s * R * 0.9, -R * 0.42, R * 0.22); head.add(lk); }
  } else {
    bangs(5, 0.45, 0.45);
  }
  if (L.cap) {
    const cm = cloth(L.cap);
    const cp = new THREE.Mesh(new THREE.SphereGeometry(R * 1.1, 36, 18, 0, TAU, 0, Math.PI * 0.46), cm); sh(cp); cp.rotation.x = -0.18; cp.position.y = R * 0.08; head.add(cp);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.62, R * 0.62, R * 0.07, 32, 1, false, -Math.PI / 2, Math.PI), cm); sh(brim); brim.scale.set(1, 1, 1.1); brim.position.set(0, R * 0.42, R * 0.72); brim.rotation.x = 0.12; head.add(brim);
    const btn = S(R * 0.08, cm); btn.position.set(0, R * 1.18, -R * 0.15); head.add(btn);
    if (L.capLogo) { const lg = logoDecal(L.capLogo, R * 0.62, '#ffffff'); lg.position.set(0, R * 0.78, R * 0.83); lg.rotation.x = -0.5; head.add(lg); }
  }
}

// ---------- Karts ----------
// Liefert dieselben Teile wie das alte Kart: body, wheels, front, flames, Fahrersitz bei z = -0.42.
export function makeKartBody(def, body) {
  const col = def.col, st = def.style || def.kart;
  const paint = new THREE.MeshPhysicalMaterial({ color: col.paint, metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });
  const trim = new THREE.MeshPhysicalMaterial({ color: col.trim, metalness: 0.25, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  const accent = plastic(col.accent), dark = mat('#23262b', { r: 0.55, m: 0.3 }), chrome = mat('#e8ecf0', { m: 1, r: 0.15 }), seatM = mat(col.seat, { r: 0.6, sheen: 0.4 });
  const led = mat('#9fe8ff', { e: 2.4, ec: '#7fdcff' });
  const add = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); body.add(m); return m; };
  // Bodenplatte
  add(rbox(1.7, 0.18, 3.5, 0.08, dark), 0, 0.3, 0.05);
  if (st === 'sport' || st === 'checker') {
    const nose = new THREE.Shape(); nose.moveTo(-0.75, -1.0); nose.lineTo(0.75, -1.0); nose.lineTo(0.62, 0.9); nose.quadraticCurveTo(0, 1.25, -0.62, 0.9); nose.closePath();
    const ng = new THREE.ExtrudeGeometry(nose, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 5, curveSegments: 12 }); ng.rotateX(-Math.PI / 2); ng.translate(0, 0.38, 0.85);
    const n = sh(new THREE.Mesh(ng, paint)); n.rotation.x = 0.1; n.position.y = 0.14; body.add(n);
    const cowl = rbox(1.2, 0.42, 1.1, 0.18, paint); add(cowl, 0, 0.72, 0.2, -0.25);
    const hood = st === 'sport' ? logoDecal('bolt', 0.95, col.accent) : decal(0.5, 1.2, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) { c.fillStyle = (x + y) % 2 ? '#1d1f24' : '#ffffff'; c.fillRect(x * w / 3, y * h / 8, w / 3, h / 8); } }, 48);
    hood.rotation.x = -Math.PI / 2 + 0.1; hood.position.set(0, 0.74, 1.05); if (st === 'sport') hood.rotation.z = Math.PI; body.add(hood);
    add(rbox(1.9, 0.16, 0.36, 0.06, trim), 0, 0.42, 1.98);
    for (const s of [-1, 1]) {
      add(rbox(0.36, 0.5, 1.7, 0.14, paint), s * 0.86, 0.52, -0.25);
      const l = rbox(0.34, 0.07, 0.14, 0.03, led); add(l, s * 0.42, 0.58, 2.04, 0, s * 0.25);
      add(rbox(0.06, 0.32, 1.2, 0.03, trim), s * 1.05, 0.55, -0.3);
    }
    if (st === 'checker') { for (const s of [-1, 1]) add(rbox(0.5, 0.06, 0.5, 0.03, trim), s * 0.75, 0.38, 2.05, 0, s * 0.5); }
  } else if (st === 'buggy') {
    const tub = S(1, paint, 36, 24); tub.scale.set(0.95, 0.42, 1.55); add(tub, 0, 0.62, 0.35);
    const hoodT = S(0.8, trim, 32, 20); hoodT.scale.set(0.82, 0.3, 0.9); add(hoodT, 0, 0.78, 0.95);
    const spots = logoDecal('paw', 0.45, col.paint === '#6fbf3a' ? '#5a9a2a' : '#ffffff'); spots.rotation.x = -Math.PI / 2 + 0.25; spots.position.set(0, 1.05, 0.9); body.add(spots);
    add(rbox(1.95, 0.24, 0.38, 0.1, mat(col.accent, { r: 0.4 })), 0, 0.38, 1.95);
    for (const s of [-1, 1]) {
      const hl = CY(0.2, 0.2, 0.16, chrome); add(hl, s * 0.48, 0.62, 1.9, Math.PI / 2);
      const gl = S(0.17, mat('#fff3c4', { e: 1.6, ec: '#ffd88a' })); gl.scale.z = 0.4; add(gl, s * 0.48, 0.62, 1.98);
      const pd = logoDecal('paw', 0.42, col.trim); pd.position.set(s * 0.97, 0.62, -0.3); pd.rotation.y = s * Math.PI / 2; body.add(pd);
    }
    // Überrollbügel und Auspuff
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 10, 24, Math.PI), mat(col.accent, { r: 0.35, m: 0.4 })); sh(bar); add(bar, 0, 1.15, -1.05);
    const ex = CY(0.13, 0.17, 0.7, chrome); add(ex, 0.55, 1.15, -1.45, -0.6);
    const tip = TO(0.15, 0.04, dark); add(tip, 0.55, 1.42, -1.62, -0.6 + Math.PI / 2);
  } else if (st === 'star') {
    const pr = new THREE.Shape(); pr.moveTo(-1.6, 0); pr.lineTo(2.0, 0); pr.lineTo(2.05, 0.18); pr.quadraticCurveTo(1.2, 0.45, 0.4, 0.62); pr.lineTo(-0.4, 0.55); pr.quadraticCurveTo(-1.2, 0.8, -1.6, 0.5); pr.closePath();
    const g = new THREE.ExtrudeGeometry(pr, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -0.6); g.rotateY(-Math.PI / 2);
    const b = sh(new THREE.Mesh(g, paint)); b.position.y = 0.3; body.add(b);
    const star = logoDecal('star', 0.8, col.trim); star.rotation.x = -Math.PI / 2 + 0.3; star.position.set(0, 0.88, 1.15); body.add(star);
    add(rbox(2.0, 0.18, 0.34, 0.07, trim), 0, 0.38, 2.0, 0, 0, 0);
    for (const s of [-1, 1]) { add(rbox(0.4, 0.46, 1.6, 0.16, trim), s * 0.85, 0.5, -0.2); const st2 = logoDecal('star', 0.36, col.paint); st2.position.set(s * 1.06, 0.55, -0.2); st2.rotation.y = s * Math.PI / 2; body.add(st2); add(rbox(0.36, 0.07, 0.14, 0.03, led), s * 0.45, 0.48, 2.12, 0, s * 0.3); }
  }
  // Sitz, Lenkrad, Motor
  add(rbox(0.9, 0.62, 0.22, 0.1, seatM), 0, 0.92, -0.86, -0.25);
  add(rbox(0.9, 0.18, 0.7, 0.08, seatM), 0, 0.62, -0.5);
  const col2 = CY(0.04, 0.04, 0.55, dark); add(col2, 0, 0.92, 0.42, -0.9);
  const sw = TO(0.24, 0.045, dark); add(sw, 0, 1.12, 0.28, -0.7);
  add(rbox(1.05, 0.5, 0.6, 0.1, mat('#3a3f47', { m: 0.7, r: 0.35 })), 0, 0.78, -1.45);
  const flames = [];
  for (const s of [-0.32, 0.32]) {
    add(CY(0.1, 0.13, 0.55, mat('#8a929c', { m: 0.6, r: 0.3 })), s, 0.95, -1.8, Math.PI / 2 - 0.3);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.4, 12, 1, true).rotateX(-Math.PI / 2 + 0.3), new THREE.MeshBasicMaterial({ color: '#ff9a1f', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(s, 1.1, -2.35); f.visible = false; body.add(f); flames.push(f);
  }
  // Heckflügel
  if (st !== 'buggy') {
    const wing = rbox(2.2, 0.1, 0.6, 0.04, st === 'star' ? paint : paint); add(wing, 0, 1.55, -1.6, 0.12);
    for (const s of [-1, 1]) { const ep = rbox(0.08, 0.5, 0.75, 0.03, trim); add(ep, s * 1.12, 1.5, -1.6); add(rbox(0.07, 0.5, 0.16, 0.03, dark), s * 0.6, 1.26, -1.5); }
    if (st === 'star') for (const s of [-1, 1]) { const sd = logoDecal('star', 0.3, col.trim); sd.position.set(s * 1.165, 1.5, -1.6); sd.rotation.y = s * Math.PI / 2; body.add(sd); }
    if (st === 'checker') { const ck = decal(0.7, 0.4, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) { c.fillStyle = (x + y) % 2 ? '#1d1f24' : '#ffffff'; c.fillRect(x * w / 7, y * h / 4, w / 7 + 1, h / 4 + 1); } }, 70); ck.position.set(1.17, 1.5, -1.6); ck.rotation.y = Math.PI / 2; body.add(ck); }
    if (st === 'sport') { const bl = logoDecal('bolt', 0.42, col.paint); bl.rotation.x = -Math.PI / 2; bl.position.set(0.55, 1.62, -1.6); body.add(bl); const ck = decal(0.5, 0.3, (c, w, h) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { c.fillStyle = (x + y) % 2 ? '#1d1f24' : '#ffffff'; c.fillRect(x * w / 5, y * h / 3, w / 5 + 1, h / 3 + 1); } }, 50); ck.position.set(-1.06, 0.55, -1.0); ck.rotation.y = -Math.PI / 2; body.add(ck); }
  }
  // Räder: breite Reifen mit Profil, farbige Felgen
  const wheels = [], front = [];
  const tireGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.5, 28, 3).rotateZ(Math.PI / 2);
  { const p = tireGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (Math.abs(x) > 0.24) { const k = 0.93; p.setY(i, p.getY(i) * k); p.setZ(i, p.getZ(i) * k); } } tireGeo.computeVertexNormals(); }
  const tread = ctex(64, 256, (c, w, h) => { c.fillStyle = '#1b1c20'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c2e33'; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(6, y); c.lineTo(w / 2, y + 8); c.lineTo(w - 6, y); c.lineTo(w - 6, y + 6); c.lineTo(w / 2, y + 14); c.lineTo(6, y + 6); c.fill(); } }); tread.wrapS = tread.wrapT = THREE.RepeatWrapping;
  const rubber = new THREE.MeshStandardMaterial({ color: '#ffffff', map: tread, roughness: 0.92 });
  const rimM = new THREE.MeshPhysicalMaterial({ color: col.rim, metalness: 0.6, roughness: 0.25, clearcoat: 0.6 });
  const rimGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.52, 20).rotateZ(Math.PI / 2), hubGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.56, 10).rotateZ(Math.PI / 2);
  for (const [x, z, fr] of [[-1.05, 1.15, 1], [1.05, 1.15, 1], [-1.1, -1.05, 0], [1.1, -1.05, 0]]) {
    const piv = new THREE.Group(); piv.position.set(x, 0.5, z); body.add(piv);
    const w = new THREE.Group(); piv.add(w);
    w.add(sh(new THREE.Mesh(tireGeo, rubber))); w.add(new THREE.Mesh(rimGeo, rimM)); w.add(new THREE.Mesh(hubGeo, chrome));
    for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.08), rimM); sp.rotation.x = i * TAU / 5; sp.position.x = x > 0 ? 0.27 : -0.27; w.add(sp); }
    if (!fr) w.scale.set(1.2, 1.08, 1.08);
    wheels.push(w); if (fr) front.push(piv);
  }
  return { paint, wheels, front, flames };
}

// Porträts: Figur vor ihrem Kart, einmal gerendert
const portraitCaches = {};
export function racerPortraits(list, mode = 'kart') {
  const ck = mode + ':' + list.map(d => d.id).join(',');
  if (portraitCaches[ck]) return portraitCaches[ck];
  const portraitCache = portraitCaches[ck] = {};
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 400;
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const sc = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r), es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8), new THREE.MeshBasicMaterial({ color: '#dfe9f5', side: THREE.BackSide }))); const lp = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); lp.position.set(0, 8, 4); lp.lookAt(0, 0, 0); es.add(lp);
    sc.environment = pm.fromScene(es, 0.04).texture;
    sc.environmentIntensity = 0.55; sc.add(new THREE.HemisphereLight('#ffffff', '#b8c4d0', 0.35)); const dl = new THREE.DirectionalLight('#fff1dc', 3.2); dl.position.set(3.5, 7, 5); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); Object.assign(dl.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); dl.shadow.radius = 4; dl.shadow.bias = -0.0005; sc.add(dl); const fill = new THREE.DirectionalLight('#cfe0ff', 0.9); fill.position.set(-5, 2, 4); sc.add(fill); const rim = new THREE.DirectionalLight('#ffffff', 2.4); rim.position.set(-3, 4, -6); sc.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 80); if (mode === 'bust') { cam.position.set(0.2, 2.35, 4.6); cam.lookAt(0, 1.75, 0); } else { cam.position.set(0.5, 2.1, 7.4); cam.lookAt(0.35, 1.25, 0); }
    for (const d of list) {
      const grp = new THREE.Group(); sc.add(grp);
      if (mode !== 'bust') { const kb = new THREE.Group(); makeKartBody(d, kb); kb.scale.setScalar(0.55); kb.position.set(1.55, 0, -1.8); kb.rotation.y = -0.75; grp.add(kb); }
      const rc = makeRacer(d); rc.stand(); if (mode === 'bust') { rc.anim(0.3, 'idle'); rc.root.rotation.y = 0.25; } else { rc.root.position.set(-0.35, 0, 0.7); rc.root.rotation.y = 0.3; } grp.add(rc.root);
      r.render(sc, cam); portraitCache[d.id] = cv.toDataURL(); sc.remove(grp);
      grp.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    pm.dispose(); r.dispose(); r.forceContextLoss && r.forceContextLoss();
  } catch (e) { console.warn(e); list.forEach(d => portraitCache[d.id] = ''); }
  return portraitCache;
}
