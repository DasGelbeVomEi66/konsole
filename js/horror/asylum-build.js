// Baut eine Ebene von St. Aurel aus ihrer Rasterkarte: Böden, Wände, Decken, Türen, Gitter, Wasser,
// Verstecke, Leuchten mit Lichtkegeln, Möbel je Raumart, Blut und Schmierereien.
import * as THREE from '../../lib/three.module.min.js';
import * as AT from './asylum-tex.js';
import { cookieTexture } from './tex.js';
import { makeInmate } from './inmate.js';

export const CELL = 2;
const TAU = Math.PI * 2;
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N O S W
const ZONE = 'corwhtvzb';
const PASS = new Set('corwhtvzbSXHU123456789edLgq~');
const SEE = new Set('corwhtvzbSXHU123456789e~GB'); // Glas und Gitter lassen Blicke durch

// ---------- Hilfen ----------
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const R = (a, b) => a + rnd() * (b - a);
const pick = a => a[Math.floor(rnd() * a.length)];
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), CYL6 = new THREE.CylinderGeometry(1, 1, 1, 8);
const CAP_BAG = new THREE.CapsuleGeometry(1, 1, 4, 10);
const SPH = new THREE.SphereGeometry(1, 14, 10), TOR = new THREE.TorusGeometry(1, 0.08, 6, 20);
const mtx = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

class Merger {
  constructor() { this.parts = new Map(); }
  add(mat, geo, m) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g);
  }
  quad(mat, p0, p1, p2, p3, u) {
    const pos = [...p0, ...p1, ...p2, ...p0, ...p2, ...p3];
    const uvs = [u[0], u[1], u[2], u[3], u[4], u[5], u[0], u[1], u[4], u[5], u[6], u[7]];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals();
    this.add(mat, g);
  }
  build(group, cast = true) {
    for (const [mat, list] of this.parts) {
      let n = 0; for (const g of list) n += g.attributes.position.count;
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
      for (const g of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += c; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      geo.computeBoundingSphere(); geo.computeTangents && geo.attributes.uv && 0;
      const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = cast && !mat.transparent; group.add(m);
    }
    this.parts.clear();
  }
}

// ---------- Materialien (einmal pro Sitzung) ----------
const MC = {};
const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o));
function texMat(key, make, o = {}) {
  if (MC[key]) return MC[key];
  const t = make(); const m = std(Object.assign({ map: t.map, normalMap: t.normalMap || null, roughnessMap: t.roughnessMap || null, roughness: 1 }, o));
  if (t.normalMap) m.normalScale = new THREE.Vector2(1, 1);
  m.shadowSide = THREE.DoubleSide; return (MC[key] = m);
}
function wallMat(kind, h) {
  const m = wallMat0(kind, h); if (!m.userData.dim) { m.userData.dim = 1; m.color.set(kind === 'stone' ? '#9a948a' : '#a29a8a'); } return m;
}
function wallMat0(kind, h) {
  const hh = Math.min(h, 4.4);
  switch (kind) {
    case 'wain': return texMat('wain' + hh, () => AT.wainscotWall([196, 188, 166], [88, 60, 38], hh));
    case 'wainG': return texMat('wainG' + hh, () => AT.wainscotWall([150, 162, 142], [74, 64, 48], hh));
    case 'wood': return texMat('wood' + hh, () => AT.woodPanelWall(hh));
    case 'tile': return texMat('tile' + hh, () => AT.tileWall([92, 140, 136], [176, 172, 146], hh));
    case 'tileW': return texMat('tileW' + hh, () => AT.tileWall([196, 198, 186], [182, 180, 160], hh));
    case 'brick': return texMat('brick' + hh, () => AT.brickWall(hh));
    case 'cell': return texMat('cell' + hh, () => AT.cellWall(hh));
    case 'stone': return texMat('stone', () => AT.stoneWall(4));
    default: return texMat('conc' + hh, () => AT.bareConcrete(hh));
  }
}
function floorMat(kind) {
  switch (kind) {
    case 'carpet': return texMat('carpet', () => AT.carpetFloor([128, 44, 36]));
    case 'plank': return texMat('plank', () => AT.plankFloor());
    case 'mosaic': return texMat('mosaic', () => AT.mosaicFloor());
    case 'checker': return texMat('checker', () => AT.checkerFloor());
    case 'gravel': return texMat('gravel', () => AT.gravelFloor());
    default: return texMat('wet', () => AT.wetConcreteFloor());
  }
}
function ceilMat(kind) {
  switch (kind) {
    case 'panel': return texMat('cpanel', () => AT.panelCeil());
    case 'wood': return texMat('cbeam', () => AT.beamCeil());
    case 'brick': return texMat('cbrick', () => AT.brickWall(2));
    case 'conc': return texMat('cconc', () => AT.bareConcrete(2));
    default: return texMat('cplaster', () => AT.plasterCeil());
  }
}
const CORPSE = new Map(); let CM = null;
let PM = null;
export function propMats() {
  if (PM) return PM;
  const clothT = AT.clothTex([190, 186, 168]), matt = AT.mattressTex();
  const decal = (t, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.6 }, o));
  PM = {
    wood: std({ color: '#5a3c24', roughness: 0.55 }), woodD: std({ color: '#2e1e12', roughness: 0.5 }), woodL: std({ color: '#8a6440', roughness: 0.6 }),
    metal: std({ color: '#5c5f5c', roughness: 0.45, metalness: 0.8 }), dark: std({ color: '#222423', roughness: 0.5, metalness: 0.6 }), steel: std({ color: '#9a9c98', roughness: 0.28, metalness: 0.9 }),
    rust: std({ color: '#5e4636', roughness: 0.85, metalness: 0.45 }), paint: std({ color: '#c8c4b2', roughness: 0.6, metalness: 0.2 }), green: std({ color: '#3a4a3c', roughness: 0.55, metalness: 0.4 }),
    iron: std({ color: '#3a3c3e', roughness: 0.5, metalness: 0.7 }), enamel: std({ color: '#d8d6cc', roughness: 0.3 }), enamelD: std({ color: '#8a8478', roughness: 0.5 }),
    cloth: std({ map: clothT, roughness: 0.95 }), sheet: std({ color: '#c8c6b8', roughness: 0.95 }), mattress: std({ map: matt, roughness: 0.95 }), leather: std({ color: '#3a2418', roughness: 0.6 }),
    paper: std({ color: '#d8d0b8', roughness: 0.95 }), box: std({ color: '#7a6448', roughness: 0.95 }), black: std({ color: '#111', roughness: 0.5 }),
    brass: std({ color: '#b08a40', roughness: 0.3, metalness: 0.9 }), pipe: std({ color: '#4a3a30', roughness: 0.55, metalness: 0.6 }), pipeG: std({ color: '#3a4840', roughness: 0.5, metalness: 0.5 }),
    wax: new THREE.MeshStandardMaterial({ color: '#e8dcc0', emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0.2, roughness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: '#9ab4b0', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
    mirror: std({ color: '#4a5654', roughness: 0.22, metalness: 0.35 }), plant: std({ color: '#26301e', roughness: 0.9 }), bark: std({ color: '#241c14', roughness: 0.95 }),
    blood: decal(AT.bloodPool(), { roughness: 0.15 }), drip: decal(AT.bloodDrip(), { roughness: 0.3 }), smear: decal(AT.bloodSmear(), { roughness: 0.3 }),
    papers: decal(AT.paperScatter(), { transparent: false, depthWrite: true, roughness: 0.95 }),
    water: new THREE.MeshStandardMaterial({ color: '#1c2a20', roughness: 0.1, metalness: 0.35, transparent: true, opacity: 0.72, normalMap: waterNormal(), normalScale: new THREE.Vector2(0.4, 0.4) }),
    cookie: cookieTexture(),
    trail: decal(AT.bloodTrail(), { roughness: 0.2 }), splat: decal(AT.bloodSplat(), { roughness: 0.2 }), hands: decal(AT.bloodHands(), { roughness: 0.3 }),
    sheetB: std({ map: AT.bloodSheet(), roughness: 0.9, side: THREE.DoubleSide }), sheetD: std({ color: '#a8a290', roughness: 0.95, side: THREE.DoubleSide }),
    bloodLiq: new THREE.MeshStandardMaterial({ color: '#2a0302', roughness: 0.05, metalness: 0.3 }),
    liquid: new THREE.MeshStandardMaterial({ color: '#3a6a40', emissive: new THREE.Color('#2a8a48'), emissiveIntensity: 0.55, transparent: true, opacity: 0.6, roughness: 0.1, depthWrite: false }),
    ember: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.7, 0.15) }), coal: std({ color: '#0c0b0a', roughness: 0.6, metalness: 0.2 }), bag: std({ color: '#0e0e10', roughness: 0.25, metalness: 0.1 }),
    skinOrg: std({ color: '#8a6a58', roughness: 0.4 }),
    jar: new THREE.MeshStandardMaterial({ color: '#8a8a50', transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false }),
  };
  return PM;
}
function waterNormal() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) { const a = i / S * TAU, b = y / S * TAU; const nx = Math.sin(a * 3 + b * 2) * 0.3 + Math.sin(a * 7 - b * 5) * 0.15, ny = Math.cos(b * 4 + a) * 0.3 + Math.cos(b * 9 - a * 3) * 0.12; const k = (y * S + i) * 4; d[k] = (nx * 0.5 + 0.5) * 255; d[k + 1] = (ny * 0.5 + 0.5) * 255; d[k + 2] = 230; d[k + 3] = 255; }
  x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.4, 0.4); return t;
}

let BEAM = null;
function beamMat() {
  if (BEAM) return BEAM;
  BEAM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ float k=smoothstep(3.5,-3.5,vP.z)*smoothstep(-3.5,-2.6,vP.z); float e=.35+.65*abs(dot(vN,vV)); float s=smoothstep(.5,.12,abs(vP.x))*smoothstep(1.6,.7,abs(vP.y)); gl_FragColor=vec4(vec3(.5,.62,.85)*k*e*s*.06,1.); }' });
  return BEAM;
}

// ---------- Raster ----------
export function makeGrid(lv) {
  const rows = lv.rows, W = rows[0].length, H = rows.length;
  const at = (c, r) => (r < 0 || r >= H || c < 0 || c >= W) ? '#' : rows[r][c];
  // Raumart für jede Zelle: Sonderzeichen erben von Nachbarn
  const zone = new Array(W * H).fill(null);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (ZONE.includes(at(c, r))) zone[r * W + c] = at(c, r);
  for (let it = 0; it < 6; it++) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const ch = at(c, r); if (zone[r * W + c] || ch === '#' || 'dLgq'.includes(ch)) continue;
    for (const [dc, dr] of DIRS) { const z = zone[(r + dr) * W + c + dc]; const n = at(c + dc, r + dr); if (z && !'dLgq'.includes(n)) { zone[r * W + c] = z; break; } }
  }
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!zone[r * W + c] && at(c, r) !== '#') for (const [dc, dr] of DIRS) { const z = zone[(r + dr) * W + c + dc]; if (z) { zone[r * W + c] = z; break; } }
  const zoneOf = (c, r) => zone[r * W + c] || 'c';
  const style = (c, r) => { const x = c, z = r; if (lv.zoneAt) for (const [c0, r0, c1, r1, st] of lv.zoneAt) if (x >= c0 && x <= c1 && z >= r0 && z <= r1) return st; return lv.zones[zoneOf(c, r)] || Object.values(lv.zones)[0]; };
  return {
    rows, W, H, at, zoneOf, style,
    pass: ch => PASS.has(ch), see: ch => SEE.has(ch),
    cx: c => (c + 0.5) * CELL, cz: r => (r + 0.5) * CELL, cellOf: (x, z) => [Math.floor(x / CELL), Math.floor(z / CELL)],
    find(ch) { const o = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (rows[r][c] === ch) o.push([c, r]); return o; },
  };
}
const isRoom = ch => PASS.has(ch) && !'dLgq'.includes(ch);

// ---------- Aufbau ----------
export function buildLevel(lv, idx) {
  seed = 977 + idx * 131;
  if (!CM) CM = { skin: std({ map: AT.corpseSkin(), roughness: 0.55 }), cloth: std({ map: AT.corpseCloth(), roughness: 0.75, side: THREE.DoubleSide }), clothD: std({ map: AT.corpseCloth([88, 84, 74]), roughness: 0.75, side: THREE.DoubleSide }), uniform: std({ map: AT.corpseCloth([58, 62, 68]), roughness: 0.8 }) };
  const G = makeGrid(lv), { W, H, at } = G, M = propMats();
  const group = new THREE.Group(), mg = new Merger(), mgNS = new Merger();
  const solids = [], fixtures = [], doors = [], hides = [], drips = [], props = [], glints = [], decals = [], navBlock = new Set(), signs = [];
  let water = null, corpseN = 0; const bodiesAt = [];
  const scrawlMats = (lv.scrawl || []).map(t => new THREE.MeshStandardMaterial({ map: AT.scrawl(t), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.5 }));
  let scrawlN = 0;
  const addSolid = (x, z, w, d, extra) => { const s = Object.assign({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }, extra || {}); solids.push(s); return s; };
  const box = (mat, x, y, z, sx, sy, sz, ry = 0, m = mg) => m.add(mat, BOX, mtx(x, y, z, ry, sx, sy, sz));
  const cyl = (mat, x, y, z, r, h, ry = 0, rx = 0, rz = 0, geo = CYL) => mg.add(mat, geo, mtx(x, y, z, ry, r, h, r, rx, rz));
  // Hilfe: lokale Koordinaten eines Objekts mit Drehung ry (lokal +z zeigt in den Raum)
  const local = (x0, z0, ry) => (lx, lz) => [x0 + Math.cos(ry) * lx + Math.sin(ry) * lz, z0 - Math.sin(ry) * lx + Math.cos(ry) * lz];
  const floorY = (c, r) => at(c, r) === '~' ? -0.5 : 0;
  const cellH = (c, r) => { const ch = at(c, r); if (!PASS.has(ch) && !'GB'.includes(ch)) return 0; if ('dL'.includes(ch)) return 2.35; if (ch === 'g') return 2.9; return G.style(c, r).h; };

  // ---------- Böden, Decken, Wände ----------
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const ch = at(c, r); if (ch === '#') continue;
    const st = G.style(c, r), h = cellH(c, r), x0 = c * CELL, z0 = r * CELL, x1 = x0 + CELL, z1 = z0 + CELL, fy = floorY(c, r);
    const fm = floorMat(st.floor), cmK = st.ceil, wm = wallMat(st.wall, st.h);
    mg.quad(fm, [x0, fy, z1], [x1, fy, z1], [x1, fy, z0], [x0, fy, z0], [x0 / 2, z1 / 2, x1 / 2, z1 / 2, x1 / 2, z0 / 2, x0 / 2, z0 / 2]);
    if (cmK !== 'sky') mg.quad(ceilMat(cmK), [x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], [x0 / 2, z0 / 2, x1 / 2, z0 / 2, x1 / 2, z1 / 2, x0 / 2, z1 / 2]);
    for (const [dc, dr] of DIRS) {
      const n = at(c + dc, r + dr), nWall = n === '#';
      let a, b;
      if (dc === 1) { a = [x1, z0]; b = [x1, z1]; } else if (dc === -1) { a = [x0, z1]; b = [x0, z0]; } else if (dr === 1) { a = [x1, z1]; b = [x0, z1]; } else { a = [x0, z0]; b = [x1, z0]; }
      const ua = (dc !== 0 ? a[1] : a[0]) / 3, ub = (dc !== 0 ? b[1] : b[0]) / 3, vh = st.wall === 'stone' ? 4 : Math.min(st.h, 4.4);
      const spans = [];
      if (nWall) spans.push([fy, h]);
      else { const hn = cellH(c + dc, r + dr), fn = floorY(c + dc, r + dr); if (hn < h) spans.push([Math.max(hn, fy), h]); if (fn > fy) spans.push([fy, fn]); }
      for (const [y0, y1] of spans) if (y1 > y0) mg.quad(wm, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [ua, y0 / vh, ub, y0 / vh, ub, y1 / vh, ua, y1 / vh]);
      // Leiste und Deckenkante
      if (nWall && st.wall !== 'brick' && st.wall !== 'stone' && cmK !== 'sky') {
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, ry = dc ? Math.PI / 2 : 0;
        box(M.woodD, mx - dc * 0.03, h - 0.06, mz - dr * 0.03, 2.0, 0.12, 0.06, ry);
      }
    }
  }

  // ---------- Glas und Gitter ----------
  const along = (c, r) => { const p = ch => isRoom(ch); const ud = p(at(c, r - 1)) && p(at(c, r + 1)), lr = p(at(c - 1, r)) && p(at(c + 1, r)); return ud ? 'x' : lr ? 'z' : 'x'; };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const ch = at(c, r); if (ch !== 'G' && ch !== 'B') continue;
    const ax = along(c, r), x = G.cx(c), z = G.cz(r), ry = ax === 'x' ? 0 : Math.PI / 2, h = cellH(c, r);
    if (ch === 'G') { // Holzbrüstung, Glas, Sprossen (wie im Büroflur)
      box(M.wood, x, 0.5, z, 2.0, 1.0, 0.14, ry); box(M.woodD, x, 1.02, z, 2.04, 0.05, 0.2, ry);
      box(M.woodD, x, 2.5, z, 2.0, 0.08, 0.12, ry); box(M.wood, x, (2.54 + h) / 2, z, 2.0, h - 2.54, 0.12, ry);
      const L = local(x, z, ry); for (const s of [-1, 0]) { const [px, pz] = L(s * 1.0 + (s ? 0 : 0), 0); box(M.woodD, px + (s ? 0 : 0), 1.75, pz, 0.06, 1.5, 0.1, ry); }
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.46), M.glass); gl.position.set(x, 1.77, z); gl.rotation.y = ry; group.add(gl);
    } else {
      const L = local(x, z, ry);
      for (let i = 0; i < 13; i++) { const [px, pz] = L(-0.96 + i * 0.16, 0); cyl(M.iron, px, h / 2, pz, 0.018, h, 0, 0, 0, CYL6); }
      for (const yy of [0.12, 1.1, h - 0.15]) box(M.iron, x, yy, z, 2.0, 0.06, 0.05, ry);
    }
    solids.push({ x0: x - (ax === 'x' ? 1 : 0.09), x1: x + (ax === 'x' ? 1 : 0.09), z0: z - (ax === 'x' ? 0.09 : 1), z1: z + (ax === 'x' ? 0.09 : 1), see: true });
  }

  // ---------- Türen, Gitter, Zellentüren ----------
  let lockI = 0, gateI = 0;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const ch = at(c, r); if (!'dLgq'.includes(ch)) continue;
    const lr = at(c - 1, r) !== '#' || at(c + 1, r) !== '#', ud = at(c, r - 1) !== '#' || at(c, r + 1) !== '#';
    const passX = lr && !ud ? true : !lr && ud ? false : isRoom(at(c - 1, r)) && isRoom(at(c + 1, r));
    const x = G.cx(c), z = G.cz(r), ry = passX ? Math.PI / 2 : 0, L = local(x, z, ry);
    const st = G.style(c + (passX ? -1 : 0), r + (passX ? 0 : -1)), st2 = G.style(c + (passX ? 1 : 0), r + (passX ? 0 : 1));
    const door = { c, r, kind: ch, x, z, passX, open: 0, target: 0, ry, side: 1, locked: ch === 'L', gate: ch === 'g' ? gateI++ : -1, lock: ch === 'L' ? lockI++ : -1 };
    const hw = ch === 'g' ? 1.0 : 0.56; // halbe Öffnungsbreite
    if (ch !== 'g') { // Laibung: je nach Nachbar Mauerstück, Glaswand oder Gitter
      for (const s of [-1, 1]) {
        const nc = ry === 0 ? c + s : c, nr = ry === 0 ? r : r - s, nch = at(nc, nr), wdt = 1 - hw;
        const [px, pz] = L(s * (1 + hw) / 2, 0);
        if (nch === 'G' || nch === 'B' || (ch === 'q' && nch !== '#')) {
          if (nch === 'G') { box(M.wood, px, 0.5, pz, wdt, 1.0, 0.14, ry); box(M.woodD, px, (2.35 + cellH(c, r)) / 2, pz, wdt, 0.1, 0.12, ry); const gl = new THREE.Mesh(new THREE.PlaneGeometry(wdt, 1.3), M.glass); gl.position.set(px, 1.7, pz); gl.rotation.y = ry; group.add(gl); }
          else { for (let i = 0; i < 3; i++) { const [bx, bz] = L(s * (hw + 0.1 + i * 0.15), 0); cyl(M.iron, bx, 1.2, bz, 0.018, 2.4, 0, 0, 0, CYL6); } box(M.iron, px, 0.12, pz, wdt, 0.06, 0.05, ry); box(M.iron, px, 2.3, pz, wdt, 0.06, 0.05, ry); }
          solids.push({ x0: px - (passX ? 0.09 : wdt / 2), x1: px + (passX ? 0.09 : wdt / 2), z0: pz - (passX ? wdt / 2 : 0.09), z1: pz + (passX ? wdt / 2 : 0.09) });
        } else {
          box(M.woodD, px, 1.175, pz, wdt, 2.35, 1.96, ry);
          solids.push({ x0: px - (passX ? 0.98 : wdt / 2), x1: px + (passX ? 0.98 : wdt / 2), z0: pz - (passX ? wdt / 2 : 0.98), z1: pz + (passX ? wdt / 2 : 0.98) });
        }
      }
    }
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g); door.g = g;
    if (ch === 'd' || ch === 'L') {
      // Zarge auf beiden Seiten
      for (const f of [-1, 1]) { for (const s of [-1, 1]) { const p = new THREE.Mesh(BOX, M.woodD); p.scale.set(0.1, 2.3, 0.05); p.position.set(s * (hw + 0.05), 1.15, f * 0.99); g.add(p); } const t = new THREE.Mesh(BOX, M.woodD); t.scale.set(hw * 2 + 0.2, 0.12, 0.05); t.position.set(0, 2.3, f * 0.99); g.add(t); }
      const hinge = new THREE.Group(); hinge.position.set(-hw, 0, 0); g.add(hinge);
      const leafMat = st.wall === 'tile' || st.wall === 'tileW' ? M.paint : st.wall === 'cell' ? M.green : M.wood;
      const leaf = new THREE.Mesh(BOX, leafMat); leaf.scale.set(hw * 2 - 0.02, 2.22, 0.055); leaf.position.set(hw, 1.12, 0); leaf.castShadow = true; hinge.add(leaf);
      for (const f of [-1, 1]) { const pnl = new THREE.Mesh(BOX, M.woodD); pnl.scale.set(hw * 1.5, 0.7, 0.01); pnl.position.set(hw, 0.6, f * 0.033); hinge.add(pnl); const kn = new THREE.Mesh(SPH, M.brass); kn.scale.setScalar(0.035); kn.position.set(hw * 2 - 0.1, 1.0, f * 0.06); hinge.add(kn); }
      if (st.props === 'ward' || st.props === 'corr' || st.props === 'hosp') { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), M.glass); win.position.set(hw, 1.6, 0.03); hinge.add(win); const win2 = win.clone(); win2.position.z = -0.03; hinge.add(win2); }
      door.hinge = hinge;
    } else if (ch === 'q') {
      for (const s of [-1, 1]) { const p = new THREE.Mesh(BOX, M.iron); p.scale.set(0.08, 2.35, 0.08); p.position.set(s * (hw + 0.04), 1.17, 0); g.add(p); }
      const hinge = new THREE.Group(); hinge.position.set(-hw, 0, 0); g.add(hinge);
      for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(CYL6, M.iron); b.scale.set(0.017, 2.2, 0.017); b.position.set(0.08 + i * 0.16, 1.12, 0); hinge.add(b); }
      for (const yy of [0.1, 1.05, 2.15]) { const b = new THREE.Mesh(BOX, M.iron); b.scale.set(hw * 2, 0.06, 0.05); b.position.set(hw, yy, 0); hinge.add(b); }
      const lk = new THREE.Mesh(BOX, M.dark); lk.scale.set(0.12, 0.18, 0.1); lk.position.set(hw * 2 - 0.1, 1.05, 0); hinge.add(lk);
      door.hinge = hinge;
    } else { // großes Gittertor, fährt nach oben
      const slab = new THREE.Group(); g.add(slab);
      for (let i = 0; i < 13; i++) { const b = new THREE.Mesh(CYL6, M.iron); b.scale.set(0.025, 2.8, 0.025); b.position.set(-0.96 + i * 0.16, 1.4, 0); slab.add(b); }
      for (const yy of [0.15, 1.0, 1.9, 2.75]) { const b = new THREE.Mesh(BOX, M.rust); b.scale.set(2.0, 0.08, 0.07); b.position.set(0, yy, 0); slab.add(b); }
      const box2 = new THREE.Mesh(BOX, M.dark); box2.scale.set(2.1, 0.3, 0.4); box2.position.set(0, 2.95, 0); g.add(box2);
      door.slab = slab;
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    doors.push(door);
  }

  // ---------- Ausgang ----------
  const [xc, xr] = G.find('X')[0];
  let exit = null;
  for (const [dc, dr] of DIRS) {
    if (at(xc + dc, xr + dr) !== '#') continue; if (!PASS.has(at(xc - dc, xr - dr))) continue;
    const x = G.cx(xc) + dc * 0.97, z = G.cz(xr) + dr * 0.97, ry = Math.atan2(-dc, -dr), L = local(x, z, ry);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g);
    const mk = (mat, px, py, pz, sx, sy, sz) => { const m = new THREE.Mesh(BOX, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
    mk(M.woodD, 0, 1.3, 0, 1.9, 2.6, 0.1); mk(M.wood, -0.46, 1.25, 0.06, 0.88, 2.4, 0.06); mk(M.wood, 0.46, 1.25, 0.06, 0.88, 2.4, 0.06);
    mk(M.iron, 0, 1.15, 0.1, 1.7, 0.08, 0.04); mk(M.brass, 0.1, 1.15, 0.12, 0.06, 0.2, 0.04);
    exit = { x: x - dc * 0.6, z: z - dr * 0.6, c: xc, r: xr, g, lx: x, lz: z, ry };
    signs.push({ x: x - dc * 0.08, y: 2.8, z: z - dr * 0.08, ry, text: lv.exit.label.split(',')[0] });
    const [sx, sz] = L(0, 0.4); fixtures.push({ x: sx, y: 2.6, z: sz, kind: 'exit', fate: 9, cur: 0, dip: 0, col: 0x60ff90 });
    break;
  }

  // ---------- Wasser ----------
  if (G.find('~').length) {
    const cells = G.find('~'), shape = new THREE.BufferGeometry(), pos = [];
    for (const [c, r] of cells) { const x0 = c * CELL, z0 = r * CELL, x1 = x0 + CELL, z1 = z0 + CELL; pos.push(x0, 0, z1, x1, 0, z1, x1, 0, z0, x0, 0, z1, x1, 0, z0, x0, 0, z0); }
    shape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / 4, pos[i + 2] / 4); shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); shape.computeVertexNormals();
    water = new THREE.Mesh(shape, M.water); water.position.y = -0.16; water.receiveShadow = true; group.add(water);
  }

  // ---------- Verstecke ----------
  const wallDir = (c, r) => { let best = null; for (let i = 0; i < 4; i++) { const [dc, dr] = DIRS[i]; if (at(c + dc, r + dr) !== '#') continue; const op = at(c - dc, r - dr); const sc = (isRoom(op) ? 2 : 0) + (i === 0 ? 0.5 : 0); if (!best || sc > best.sc) best = { dc, dr, sc }; } return best; };
  for (const [c, r] of G.find('H')) {
    const wd = wallDir(c, r); if (!wd) continue; const st = G.style(c, r);
    const metal = ['store', 'ante', 'cell', 'cellhall', 'bath', 'pump', 'sewer', 'morgue', 'hydro', 'guard'].includes(st.props);
    const x = G.cx(c) + wd.dc * 0.66, z = G.cz(r) + wd.dr * 0.66, ry = Math.atan2(-wd.dc, -wd.dr);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g);
    const wdt = metal ? 0.62 : 1.0, hgt = metal ? 1.95 : 2.05, dep = 0.62, bm = metal ? M.green : M.woodD;
    const body = new THREE.Mesh(BOX, bm); body.scale.set(wdt, hgt, dep); body.position.y = hgt / 2; g.add(body);
    if (!metal) { const cr = new THREE.Mesh(BOX, M.wood); cr.scale.set(wdt + 0.08, 0.1, dep + 0.06); cr.position.y = hgt + 0.05; g.add(cr); }
    const hinge = new THREE.Group(); hinge.position.set(-wdt / 2, 0, dep / 2); g.add(hinge);
    const dm = metal ? M.green : M.wood;
    const leaf = new THREE.Mesh(BOX, dm); leaf.scale.set(wdt - 0.04, hgt - 0.08, 0.03); leaf.position.set(wdt / 2, hgt / 2, 0.01); hinge.add(leaf);
    if (metal) for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(BOX, M.black); s.scale.set(0.3, 0.02, 0.01); s.position.set(wdt / 2, 1.5 + i * 0.05, 0.03); hinge.add(s); }
    else { const p = new THREE.Mesh(BOX, M.woodD); p.scale.set(wdt * 0.7, hgt * 0.6, 0.01); p.position.set(wdt / 2, hgt * 0.55, 0.03); hinge.add(p); }
    const kn = new THREE.Mesh(SPH, M.brass); kn.scale.setScalar(0.03); kn.position.set(wdt - 0.1, 1.05, 0.05); hinge.add(kn);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const wx = wd.dc, wz = wd.dr;
    hides.push({ type: 'locker', x, z, ry, g, hinge, open: 0, target: 0, wx, wz, inX: x - wx * 0.02, inZ: z - wz * 0.02, outX: x - wx * 1.0, outZ: z - wz * 1.0, eye: 1.55, metal });
    addSolid(x, z, Math.abs(wx) ? dep : wdt, Math.abs(wz) ? dep : wdt, { hide: true });
  }
  for (const [c, r] of G.find('U')) {
    const st = G.style(c, r), pew = st.props === 'chapel';
    if (pew) { // Kirchenbank quer im Raum, Blick Richtung Altar (Westen)
      const x = G.cx(c), z = G.cz(r), ry = Math.PI / 2, L = local(x, z, ry);
      box(M.woodD, x, 0.45, z, 0.5, 0.06, 2.0, 0); box(M.woodD, x + 0.24, 0.8, z, 0.06, 0.7, 2.0, 0); box(M.wood, x - 0.28, 0.85, z, 0.04, 0.12, 2.0, 0);
      for (const s of [-0.95, 0.95]) box(M.woodD, x, 0.45, z + s, 0.55, 0.9, 0.06);
      addSolid(x, z, 0.6, 2.0, { low: true }); navBlock.add(r * W + c);
      hides.push({ type: 'bed', x, z, ry: -Math.PI / 2, inX: x, inZ: z, outX: x - 0.85, outZ: z, wx: 1, wz: 0, eye: 0.3, lookYaw: Math.PI / 2 });
      continue;
    }
    const wd = wallDir(c, r) || { dc: 0, dr: -1 };
    const ry = Math.atan2(-wd.dc, -wd.dr), x = G.cx(c), z = G.cz(r), L = local(x, z, ry);
    // Eisenbett: Kopfteil an der Wand, Länge 2 m in den Raum
    const cellBunk = st.props === 'cell';
    const fy = cellBunk ? 0.42 : 0.55;
    const [bx, bz] = L(cellBunk ? -0.45 : 0, 0.02);
    const BL = local(bx, bz, ry);
    for (const [lx, lz] of [[-0.46, -0.9], [0.46, -0.9], [-0.46, 0.9], [0.46, 0.9]]) { const [px, pz] = BL(lx, lz); cyl(M.iron, px, fy / 2, pz, 0.02, fy); }
    for (const s of [-1, 1]) { const [px, pz] = BL(0, s * 0.92); box(M.iron, px, fy + (s < 0 ? 0.4 : 0.2), pz, 0.96, 0.04, 0.04, ry); const [qx, qz] = BL(s * 0.47, 0); box(M.iron, qx, fy, qz, 0.03, 0.03, 1.86, ry); }
    { const [px, pz] = BL(0, -0.95); box(M.iron, px, fy + 0.25, pz, 0.98, 0.5, 0.03, ry); }
    { const [px, pz] = BL(0, 0); box(M.mattress, px, fy + 0.08, pz, 0.9, 0.12, 1.84, ry); box(rnd() < 0.4 ? M.sheetB : M.sheet, px + Math.cos(ry) * 0.02, fy + 0.15, pz, 0.94, 0.03, 1.2, ry + R(-0.08, 0.08)); }
    { const [px, pz] = BL(0, -0.7); box(M.sheet, px, fy + 0.2, pz, 0.6, 0.08, 0.35, ry); }
    let sideK = 1; { const [tx, tz] = BL(1.0, 0); const [tc, tr] = G.cellOf(tx, tz); if (!isRoom(at(tc, tr))) sideK = -1; }
    const [ox, oz] = BL(0.95 * sideK, 0.1);
    navBlock.add(r * W + c);
    addSolid(bx, bz, Math.abs(Math.sin(ry)) > 0.5 ? 1.9 : 1.0, Math.abs(Math.sin(ry)) > 0.5 ? 1.0 : 1.9, { low: true });
    // seitlich hinausschauen
    const side = local(0, 0, ry)(sideK, 0); const lookYaw = Math.atan2(-side[0], -side[1]);
    hides.push({ type: 'bed', x: bx, z: bz, ry, inX: bx, inZ: bz, outX: ox, outZ: oz, wx: -side[0], wz: -side[1], eye: 0.28, lookYaw });
  }

  // ---------- Räume finden und möblieren ----------
  const roomId = new Int32Array(W * H).fill(-1), rooms = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (roomId[r * W + c] >= 0 || !isRoom(at(c, r)) || at(c, r) === '~') continue;
    const z0 = G.zoneOf(c, r), q = [[c, r]], cells = []; roomId[r * W + c] = rooms.length;
    while (q.length) { const [a, b] = q.pop(); cells.push([a, b]); for (const [dc, dr] of DIRS) { const na = a + dc, nb = b + dr; if (na < 0 || nb < 0 || na >= W || nb >= H) continue; if (roomId[nb * W + na] >= 0) continue; const ch = at(na, nb); if (!isRoom(ch) || ch === '~' || G.zoneOf(na, nb) !== z0) continue; roomId[nb * W + na] = rooms.length; q.push([na, nb]); } }
    rooms.push({ zone: z0, cells, st: G.style(c, r) });
  }
  const used = new Set(), key = (c, r) => r * W + c;
  const nearDoor = (c, r) => { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ('dLgqX'.includes(at(c + dc, r + dr))) return true; return false; };
  const special = (c, r) => !ZONE.includes(at(c, r));
  const depthRoom = (c, r, dc, dr) => { let n = 0; while (isRoom(at(c - dc * (n + 1), r - dr * (n + 1))) && n < 4) n++; return n; }; // Zellen vor der Wand
  for (const room of rooms) {
    const st = room.st, kind = st.props;
    const wallCells = [];
    for (const [c, r] of room.cells) { if (special(c, r)) continue; for (const [dc, dr] of DIRS) if (at(c + dc, r + dr) === '#') wallCells.push([c, r, dc, dr]); }
    for (let i = wallCells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [wallCells[i], wallCells[j]] = [wallCells[j], wallCells[i]]; }
    for (const [c, r, dc, dr] of wallCells) {
      if (nearDoor(c, r)) { if (rnd() < 0.5) wallDecor(c, r, dc, dr, st, true); continue; }
      const k = key(c, r) * 4 + DIRS.findIndex(d => d[0] === dc && d[1] === dr);
      if (used.has(key(c, r))) { if (rnd() < 0.35) wallDecor(c, r, dc, dr, st, true); continue; }
      const deep = depthRoom(c, r, dc, dr) >= 1; // Gang breiter als eine Zelle?
      const x = G.cx(c) + dc * 1.0, z = G.cz(r) + dr * 1.0, ry = Math.atan2(-dc, -dr); // an der Wand, lokal +z in den Raum
      const placed = wallProp(kind, x, z, ry, deep, c, r);
      if (placed) used.add(key(c, r)); else if (rnd() < 0.4) wallDecor(c, r, dc, dr, st, false);
    }
    // Mittelstücke in großen Räumen
    for (const [c, r] of room.cells) {
      if (special(c, r) || used.has(key(c, r)) || nearDoor(c, r)) continue;
      let open = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (isRoom(at(c + dc, r + dr))) open++;
      if (open < 9) continue;
      if (centerProp(kind, G.cx(c), G.cz(r), c, r)) { used.add(key(c, r)); navBlock.add(key(c, r)); for (const [dc, dr] of DIRS) used.add(key(c + dc, r + dr)); }
    }
    // Bodendekor: Papier, Blut
    for (const [c, r] of room.cells) {
      if (rnd() < (kind === 'office' || kind === 'hall' ? 0.25 : 0.08)) decalFloor(M.papers, G.cx(c) + R(-0.6, 0.6), G.cz(r) + R(-0.6, 0.6), R(0.4, 0.9), floorY(c, r));
      if (kind === 'yard') continue;
      const fy0 = floorY(c, r), bk = lv.blood || 1;
      if (rnd() < 0.09 * bk) decalFloor(M.blood, G.cx(c) + R(-0.5, 0.5), G.cz(r) + R(-0.5, 0.5), R(0.8, 1.9), fy0);
      if (rnd() < 0.05 * bk) decalFloor(M.splat, G.cx(c) + R(-0.6, 0.6), G.cz(r) + R(-0.6, 0.6), R(0.9, 1.8), fy0);
      if (rnd() < 0.04 * bk && fy0 === 0) { // Schleifspur entlang des Raums
        const horiz = isRoom(at(c - 1, r)) && isRoom(at(c + 1, r)), m = new THREE.Mesh(new THREE.PlaneGeometry(R(3, 5), R(0.6, 0.9)), M.trail);
        m.rotation.x = -Math.PI / 2; m.rotation.z = (horiz ? 0 : Math.PI / 2) + R(-0.15, 0.15) + (rnd() < 0.5 ? Math.PI : 0); m.position.set(G.cx(c), 0.007 + decals.length * 0.0001, G.cz(r)); group.add(m); decals.push(m);
      }
    }
  }

  // Leiche: eine Figur in fester Haltung, in die Levelgeometrie eingebacken
  function corpse(x, z, ry, pose, y0 = 0) {
    const f = makeInmate(pick(['insasse', 'insasse', 'blind', 'waerter']), 500 + corpseN++ + idx * 50), j = f;
    f.root.position.set(x, y0, z); f.root.rotation.y = ry; bodiesAt.push([x, z, pose, y0]);
    const A2 = j.arms, Lg = j.legs, side = rnd() < 0.5 ? -1 : 1;
    if (pose === 'sit') { // an die Wand gesackt, Kopf zur Seite auf die Brust, Arme schlaff
      j.hips.position.y = 0.15; j.hips.rotation.z = side * R(0.05, 0.18); j.spine.rotation.set(-0.2, 0, side * R(0.1, 0.25)); j.chest.rotation.set(0.15, side * 0.15, side * 0.12); j.neck.rotation.set(R(0.45, 0.7), side * R(0.2, 0.5), side * R(0.35, 0.6));
      Lg.forEach((l, i) => { l.th.rotation.set(-R(1.2, 1.5), side * 0.1, l.s * R(0.25, 0.55)); l.kn.rotation.x = i ? R(0.05, 0.3) : R(0.6, 1.3); l.ft.rotation.set(-0.5, l.s * 0.6, 0); });
      A2.forEach(a => { a.sh.rotation.set(R(-0.25, 0.15), 0, a.s * R(0.05, 0.25)); a.el.rotation.x = R(-0.9, -0.3); a.hand.rotation.set(0.4, 0, a.s * 0.6); });
    } else if (pose === 'face') { // bäuchlings, ein Arm unter dem Körper, Kopf seitlich
      j.hips.position.y = 0.14; j.hips.rotation.set(Math.PI / 2 - 0.05, 0, side * 0.1); j.spine.rotation.set(-0.08, 0, side * 0.12); j.neck.rotation.set(-0.3, side * 1.3, 0);
      A2.forEach((a, i) => { if (a.s === side) { a.sh.rotation.set(-R(2.2, 2.9), 0, a.s * R(0.3, 0.8)); a.el.rotation.x = -R(0.4, 1.4); } else { a.sh.rotation.set(-0.2, 0, -a.s * 0.25); a.el.rotation.x = -1.2; } });
      Lg.forEach(l => { l.th.rotation.set(R(-0.4, 0.05), 0, l.s * R(0.1, 0.35)); l.kn.rotation.x = R(0, 1.1); l.ft.rotation.x = 1.2; });
    } else if (pose === 'float') { j.hips.position.y = 1.1; j.neck.rotation.set(-0.5, 0, 0.4); A2.forEach(a => { a.sh.rotation.set(-0.3, 0, a.s * 0.9); a.el.rotation.x = -0.4; }); Lg.forEach(l => { l.th.rotation.set(-0.1, 0, l.s * 0.15); l.kn.rotation.x = 0.3; }); }
    else { // auf dem Rücken, ein Knie angewinkelt und gekippt, ein Arm über der Brust, Kopf weggedreht
      j.hips.position.y = 0.13; j.hips.rotation.set(-Math.PI / 2 + 0.04, 0, side * 0.08); j.chest.rotation.set(0, side * 0.2, 0); j.neck.rotation.set(-0.35, side * R(0.9, 1.3), 0);
      A2.forEach(a => { if (a.s === side) { a.sh.rotation.set(R(-0.6, 0.2), 0, a.s * R(1.0, 1.7)); a.el.rotation.x = -R(0.2, 0.9); } else { a.sh.rotation.set(-0.9, 0, -a.s * 0.5); a.el.rotation.x = -1.6; } });
      Lg.forEach((l, i) => { if (i) { l.th.rotation.set(-R(0.5, 0.9), 0, l.s * R(0.4, 0.8)); l.kn.rotation.x = R(0.9, 1.5); } else { l.th.rotation.set(0, 0, l.s * R(0.1, 0.25)); l.kn.rotation.x = R(0, 0.2); } l.ft.rotation.set(0.9, l.s * 0.5, 0); });
    }
    f.root.updateMatrixWorld(true);
    f.root.traverse(o => { if (!o.isMesh) return; let m = o.material; if (pose !== 'float' || true) m = corpseMat(m); (m.transparent ? mgNS : mg).add(m, o.geometry, o.matrixWorld); });
    if (pose === 'float') return;
    // Blutlache: länglich unter dem Körper, dazu Spritzer und eine Spur
    const L2 = local(x, z, ry), [bx, bz] = pose === 'sit' ? L2(0, 0.35) : L2(0, -0.2);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(R(1.3, 1.7), pose === 'sit' ? R(1.2, 1.6) : R(2.3, 2.9)), M.blood); pool.rotation.order = 'YXZ'; pool.rotation.set(-Math.PI / 2, ry, 0); pool.position.set(bx, y0 + 0.006 + decals.length * 0.0001, bz); group.add(pool); decals.push(pool);
    decalFloor(M.blood, x + R(-0.4, 0.4), z + R(-0.4, 0.4), R(1.2, 1.8), y0);
    if (rnd() < 0.8) decalFloor(M.splat, x + R(-1, 1), z + R(-1, 1), R(1.4, 2.2), y0);
    // halb zugedeckt mit einem blutigen Laken
    if (pose !== 'sit' && rnd() < 0.55) {
      const sg = new THREE.PlaneGeometry(1.15, 1.6, 10, 16); sg.rotateX(-Math.PI / 2); const pa = sg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const px = pa.getX(i), pz = pa.getZ(i), body = Math.max(0, 1 - (px / 0.32) ** 2) * (pz < -0.55 ? 0.6 : 1); const edge = Math.max(0, (Math.abs(px) - 0.3) / 0.27); pa.setY(i, Math.max(0.012, 0.04 + body * 0.33 + Math.sin(px * 9 + pz * 5) * 0.015 - edge * edge * 0.36)); }
      sg.computeVertexNormals(); if (!M.sheetC) { M.sheetC = M.sheetB.clone(); M.sheetC.color.set('#8a847a'); } const sh = new THREE.Mesh(sg, M.sheetC); const [sx, sz] = L2(0, R(0.0, 0.25)); sh.position.set(sx, y0, sz); sh.rotation.y = ry + R(-0.12, 0.12); sh.castShadow = sh.receiveShadow = true; group.add(sh);
    }
  }
  function corpseMat(m) {
    if (CORPSE.has(m)) return CORPSE.get(m);
    let r = m; const n = m.name || '';
    if (n.startsWith('skin')) r = CM.skin;
    else if (n === 'gown' || n === 'gownD' || n === 'bandage') r = n === 'gownD' ? CM.clothD : CM.cloth;
    else if (n === 'uniform') r = CM.uniform;
    else if (n === 'eye') { r = m.clone(); r.emissiveIntensity = 0; r.color.set('#b8b4a0'); r.roughness = 0.4; }
    CORPSE.set(m, r); return r;
  }
  function decalFloor(mat, x, z, s, fy = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * R(0.7, 1)), mat); m.rotation.x = -Math.PI / 2; m.rotation.z = R(0, TAU); m.position.set(x, fy + 0.006 + decals.length * 0.0001, z); m.receiveShadow = true; group.add(m); decals.push(m); }
  function decalWall(mat, c, r, dc, dr, y, w, h) { const x = G.cx(c) + dc * 0.985, z = G.cz(r) + dr * 0.985, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = Math.atan2(-dc, -dr); group.add(m); decals.push(m); }
  function wallDecor(c, r, dc, dr, st, nearD) {
    const p = rnd();
    if (st.props === 'yard') return;
    if (p < 0.12) decalWall(M.drip, c, r, dc, dr, R(1.3, 2.0), R(0.8, 1.2), R(1.4, 2.0));
    else if (p < 0.19) decalWall(M.smear, c, r, dc, dr, R(0.8, 1.4), 1.6, 0.8);
    else if (p < 0.26) decalWall(M.hands, c, r, dc, dr, R(1.0, 1.5), 1.2, 1.2);
    else if (p < 0.3) decalWall(M.splat, c, r, dc, dr, R(0.8, 1.8), 1.5, 1.5);
    else if (p < 0.36 && scrawlMats.length && st.props !== 'yard') decalWall(scrawlMats[scrawlN++ % scrawlMats.length], c, r, dc, dr, R(1.5, 2.1), 1.9, 0.48);
    else if (!nearD && p < 0.44 && st.wall !== 'brick' && st.wall !== 'stone') { // Heizkörper
      const x = G.cx(c) + dc * 0.9, z = G.cz(r) + dr * 0.9, ry = Math.atan2(-dc, -dr), L = local(x, z, ry);
      for (let i = 0; i < 10; i++) { const [px, pz] = L(-0.45 + i * 0.1, 0); box(M.paint, px, 0.5, pz, 0.06, 0.6, 0.12, ry); }
      const [px, pz] = L(0, 0); box(M.paint, px, 0.82, pz, 1.0, 0.04, 0.06, ry); box(M.paint, px, 0.18, pz, 1.0, 0.04, 0.06, ry);
    }
  }

  // ---------- Möbel ----------
  function covered2(x, z) { const w = R(0.7, 1.2), h = R(0.6, 1.2); box(M.sheetD, x, h / 2, z, w, h, 0.7, R(0, 3)); }
  function hangSheet(x, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(R(1.0, 1.4), R(1.5, 2.0), 4, 6), rnd() < 0.3 ? M.sheetB : M.sheetD); const pa = m.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 5 + pa.getY(i) * 2) * 0.06); m.geometry.computeVertexNormals(); m.position.set(x, 1.55, z); m.rotation.y = R(0, TAU); m.castShadow = true; group.add(m); cyl(M.black, x, 2.5, z, 0.004, 1.0); }
  function solidLocal(x, z, ry, w, d) { const s = Math.abs(Math.sin(ry)) > 0.5; addSolid(x, z, s ? d : w, s ? w : d); }
  function chair(x, z, ry, toppled) {
    const L = local(x, z, ry), g = new Merger();
    if (toppled) { const [px, pz] = L(0, 0); box(M.wood, px, 0.22, pz, 0.44, 0.44, 0.04, ry, mg); box(M.wood, px, 0.03, pz, 0.44, 0.05, 0.44, ry + 0.3); return; }
    const [px, pz] = L(0, 0); box(M.wood, px, 0.46, pz, 0.44, 0.04, 0.42, ry);
    { const [bx, bz] = L(0, -0.2); box(M.wood, bx, 0.75, bz, 0.42, 0.5, 0.03, ry); }
    for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) { const [qx, qz] = L(lx, lz); box(M.woodD, qx, 0.23, qz, 0.035, 0.46, 0.035, ry); }
  }
  function paperStack(x, y, z, n = 4) { for (let i = 0; i < n; i++) box(M.paper, x + R(-0.08, 0.08), y + i * 0.004, z + R(-0.06, 0.06), 0.21, 0.003, 0.29, R(-0.5, 0.5)); }
  function wallProp(kind, x, z, ry, deep, c, r) {
    const L = local(x, z, ry), p = rnd();
    const at2 = (lx, lz) => L(lx, lz);
    const fileCab = () => { const [px, pz] = at2(0, 0.3); box(M.green, px, 0.66, pz, 0.48, 1.32, 0.6, ry); for (let i = 0; i < 4; i++) { const [hx, hz] = at2(0, 0.61); box(M.steel, hx, 0.2 + i * 0.32, hz, 0.14, 0.025, 0.03, ry); box(M.black, hx, 0.32 + i * 0.32, hz, 0.44, 0.008, 0.005, ry); } solidLocal(px, pz, ry, 0.5, 0.62); return true; };
    const shelf = (stuff) => { const [px, pz] = at2(0, 0.22); for (const s of [-0.78, 0.78]) { const [qx, qz] = at2(s, 0.22); box(M.metal, qx, 1.0, qz, 0.04, 2.0, 0.42, ry); } for (let i = 0; i < 5; i++) { box(M.metal, px, 0.12 + i * 0.44, pz, 1.6, 0.025, 0.42, ry); for (let k = 0; k < 4; k++) if (rnd() < 0.7) { const [bx, bz] = at2(-0.55 + k * 0.37 + R(-0.05, 0.05), 0.22); const hh = R(0.16, 0.34); box(stuff === 'files' ? pick([M.box, M.woodL, M.green, M.paper]) : M.box, bx, 0.14 + i * 0.44 + hh / 2, bz, R(0.22, 0.32), hh, 0.34, ry + R(-0.1, 0.1)); } } solidLocal(px, pz, ry, 1.65, 0.45); return true; };
    const bench = () => { const [px, pz] = at2(0, 0.28); box(M.wood, px, 0.44, pz, 1.6, 0.05, 0.4, ry); const [bx, bz] = at2(0, 0.06); box(M.wood, bx, 0.75, bz, 1.6, 0.36, 0.04, ry); for (const s of [-0.7, 0.7]) { const [qx, qz] = at2(s, 0.28); box(M.woodD, qx, 0.22, qz, 0.05, 0.44, 0.36, ry); } solidLocal(px, pz, ry, 1.6, 0.45); return true; };
    const wheelchair = () => { const [px, pz] = at2(R(-0.4, 0.4), 0.5); const ry2 = ry + R(-0.6, 0.6), Lw = local(px, pz, ry2); for (const s of [-1, 1]) { const [wx, wz] = Lw(s * 0.3, 0); mg.add(M.steel, TOR, mtx(wx, 0.3, wz, ry2 + Math.PI / 2, 0.3, 0.3, 0.6)); } const [sx, sz] = Lw(0, 0); box(M.leather, sx, 0.5, sz, 0.48, 0.05, 0.44, ry2); const [bx, bz] = Lw(0, -0.22); box(M.leather, bx, 0.78, bz, 0.46, 0.5, 0.04, ry2); for (const s of [-1, 1]) { const [hx, hz] = Lw(s * 0.24, -0.26); box(M.steel, hx, 0.7, hz, 0.025, 0.7, 0.025, ry2); } solidLocal(px, pz, ry2, 0.6, 0.6); return true; };
    const desk = () => { const [px, pz] = at2(0, 0.42); box(M.wood, px, 0.76, pz, 1.5, 0.05, 0.75, ry); for (const s of [-1, 1]) { const [qx, qz] = at2(s * 0.55, 0.42); box(M.woodD, qx, 0.37, qz, 0.38, 0.74, 0.7, ry); } { const [tx, tz] = at2(R(-0.3, 0.1), 0.4); box(M.dark, tx, 0.86, tz, 0.4, 0.14, 0.32, ry + R(-0.2, 0.2)); box(M.black, tx, 0.95, tz, 0.36, 0.04, 0.08, ry); } { const [ax, az] = at2(0.5, 0.3); paperStack(ax, 0.79, az, 6); } { const [lx, lz] = at2(-0.55, 0.25); cyl(M.brass, lx, 0.8, lz, 0.07, 0.03); cyl(M.brass, lx, 0.98, lz, 0.012, 0.36); mg.add(M.green, CYL, mtx(lx, 1.17, lz, 0, 0.12, 0.1, 0.12)); } chair(...at2(R(-0.2, 0.2), 1.05), ry + Math.PI + R(-0.5, 0.5), rnd() < 0.3); solidLocal(px, pz, ry, 1.5, 0.78); return true; };
    const sink = () => { const [px, pz] = at2(0, 0.25); box(M.enamel, px, 0.82, pz, 0.6, 0.18, 0.45, ry); cyl(M.enamel, px, 0.4, pz, 0.07, 0.8); const [mx, mz] = at2(0, 0.02); box(M.mirror, mx, 1.55, mz, 0.5, 0.65, 0.02, ry); const [tx, tz] = at2(0, 0.05); cyl(M.steel, tx, 1.0, tz, 0.015, 0.12); return true; };
    const tub = () => { const [px, pz] = at2(0, 0.45); const T = local(px, pz, ry + Math.PI / 2); box(M.enamel, px, 0.42, pz, 1.7, 0.56, 0.78, ry + Math.PI / 2); box(rnd() < 0.45 ? M.bloodLiq : M.enamelD, px, 0.66, pz, 1.56, 0.04, 0.64, ry + Math.PI / 2); for (const [lx, lz] of [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]]) { const [qx, qz] = T(lx, lz); mg.add(M.iron, SPH, mtx(qx, 0.08, qz, 0, 0.07, 0.09, 0.07)); } solidLocal(px, pz, ry, 0.8, 1.72); if (rnd() < 0.3) decalFloor(M.blood, px, pz + 0.6, 0.9); return true; };
    const toilet = () => { const [px, pz] = at2(0, 0.3); cyl(M.enamel, px, 0.2, pz, 0.16, 0.4); box(M.enamel, px, 0.42, pz, 0.38, 0.05, 0.46, ry); const [tx, tz] = at2(0, 0.08); box(M.enamel, tx, 0.9, tz, 0.44, 0.3, 0.16, ry); return true; };
    const nightstand = () => { const [px, pz] = at2(0, 0.25); box(M.paint, px, 0.35, pz, 0.45, 0.7, 0.42, ry); paperStack(px, 0.71, pz, 1); if (rnd() < 0.5) cyl(M.glass, px + 0.1, 0.78, pz, 0.035, 0.12); return true; };
    const gurney = () => { const [px, pz] = at2(R(-0.2, 0.2), 0.48); const ry2 = ry + Math.PI / 2 + R(-0.12, 0.12), Lg = local(px, pz, ry2); box(M.steel, px, 0.82, pz, 1.9, 0.04, 0.66, ry2); box(M.mattress, px, 0.88, pz, 1.85, 0.08, 0.62, ry2); for (const [lx, lz] of [[-0.85, -0.28], [0.85, -0.28], [-0.85, 0.28], [0.85, 0.28]]) { const [qx, qz] = Lg(lx, lz); box(M.steel, qx, 0.42, qz, 0.03, 0.82, 0.03, ry2); mg.add(M.black, SPH, mtx(qx, 0.05, qz, 0, 0.05, 0.05, 0.05)); } const [sx, sz] = Lg(R(-0.3, 0.3), 0); if (rnd() < 0.6) box(rnd() < 0.5 ? M.sheetB : M.sheet, sx, 0.95, sz, R(1.0, 1.7), 0.04, 0.7, ry2 + R(-0.15, 0.15)); if (rnd() < 0.35) decalFloor(M.blood, px, pz, 1.0); solidLocal(px, pz, ry, 0.7, 1.95); return true; };
    const body = () => { const r2 = gurney(); const [px, pz] = at2(0, 0.48); box(M.sheet, px, 1.0, pz, 0.5, 0.18, 1.6, ry); mg.add(M.sheet, SPH, mtx(...(() => { const q = local(px, pz, ry)(0, -0.75); return [q[0], 1.04, q[1]]; })(), 0, 0.15, 0.12, 0.15)); return r2; };
    const crates = () => { const [px, pz] = at2(R(-0.3, 0.3), 0.4); const s = R(0.55, 0.7); box(M.box, px, s / 2, pz, s, s, s, ry + R(-0.3, 0.3)); if (rnd() < 0.6) box(M.box, px + R(-0.1, 0.1), s + 0.22, pz, 0.45, 0.44, 0.45, ry + R(-0.5, 0.5)); solidLocal(px, pz, ry, s + 0.1, s + 0.1); return true; };
    const barrel = () => { const [px, pz] = at2(R(-0.4, 0.4), 0.38); cyl(M.rust, px, 0.45, pz, 0.3, 0.9); addSolid(px, pz, 0.62, 0.62); return true; };
    const pipes = () => { const ax = Math.abs(Math.sin(ry)) > 0.5; for (const [lz, rr, y, m] of [[0.12, 0.09, 2.3, M.pipe], [0.12, 0.06, 0.5, M.pipeG], [0.15, 0.12, 2.65, M.rust]]) { const [px, pz] = at2(0, lz); mg.add(m, CYL6, mtx(px, y, pz, ry, rr, 2.0, rr, 0, Math.PI / 2)); } if (rnd() < 0.25) { const [vx, vz] = at2(0, 0.25); mg.add(M.rust, TOR, mtx(vx, 1.3, vz, ry, 0.14, 0.14, 0.14)); } return false; };
    const candle = () => { const [px, pz] = at2(R(-0.5, 0.5), 0.3); cyl(M.brass, px, 0.6, pz, 0.025, 1.2); cyl(M.brass, px, 1.2, pz, 0.08, 0.02); cyl(M.wax, px, 1.32, pz, 0.025, 0.22); fixtures.push({ x: px, y: 1.48, z: pz, kind: 'candle', fate: 9, cur: 0, dip: 0, col: 0xffa040 }); return false; };
    const switchboard = () => { const [px, pz] = at2(0, 0.2); box(M.dark, px, 1.2, pz, 1.4, 1.6, 0.35, ry); for (let i = 0; i < 12; i++) { const [qx, qz] = at2(-0.55 + (i % 6) * 0.22, 0.38); box(M.black, qx, 1.5 - Math.floor(i / 6) * 0.4, qz, 0.1, 0.16, 0.04, ry); } solidLocal(px, pz, ry, 1.4, 0.38); return true; };
    const covered = () => { const [px, pz] = at2(R(-0.2, 0.2), 0.5); const w = R(0.8, 1.4), h = R(0.7, 1.4); box(M.woodD, px, h / 2 - 0.05, pz, w - 0.1, h - 0.1, 0.6, ry); box(M.sheetD, px, h / 2, pz, w + 0.06, h, 0.7, ry + R(-0.06, 0.06)); box(M.sheetD, px, 0.05, pz, w + 0.25, 0.04, 0.95, ry + R(-0.1, 0.1)); solidLocal(px, pz, ry, w, 0.75); return true; };
    const trunk = () => { const [px, pz] = at2(R(-0.3, 0.3), 0.3); box(M.woodD, px, 0.25, pz, 0.9, 0.5, 0.5, ry); box(M.brass, px, 0.25, pz, 0.92, 0.04, 0.52, ry); box(M.woodL, px, 0.52, pz, 0.92, 0.06, 0.52, ry); solidLocal(px, pz, ry, 0.95, 0.55); return true; };
    const bedframe = () => { const [px, pz] = at2(0, 0.12); for (const s2 of [-0.45, 0.45]) { const [qx, qz] = at2(s2, 0.12); box(M.iron, qx, 1.0, qz, 0.04, 2.0, 0.04, ry, mg); } box(M.iron, px, 1.95, pz, 0.94, 0.04, 0.04, ry); box(M.iron, px, 0.1, pz, 0.94, 0.04, 0.04, ry); for (let i = 0; i < 6; i++) { const [qx, qz] = at2(-0.4 + i * 0.16, 0.12); box(M.iron, qx, 1.0, qz, 0.015, 1.9, 0.015, ry); } return true; };
    const linenShelf = () => { const [px, pz] = at2(0, 0.25); for (const s2 of [-0.78, 0.78]) { const [qx, qz] = at2(s2, 0.25); box(M.woodD, qx, 1.0, qz, 0.05, 2.0, 0.45, ry); } for (let i = 0; i < 5; i++) { box(M.woodD, px, 0.1 + i * 0.45, pz, 1.6, 0.03, 0.45, ry); for (let k = 0; k < 3; k++) { const [bx, bz] = at2(-0.5 + k * 0.5, 0.25); box(rnd() < 0.2 ? M.sheetB : M.sheet, bx, 0.22 + i * 0.45, bz, 0.42, R(0.12, 0.26), 0.36, ry + R(-0.1, 0.1)); } } solidLocal(px, pz, ry, 1.65, 0.48); return true; };
    const gauge = () => { const [px, pz] = at2(0, 0.08); cyl(M.steel, px, 1.6, pz, 0.14, 0.05, ry, Math.PI / 2); box(M.paper, px, 1.6, pz, 0.2, 0.2, 0.06, ry); return false; };
    const oven = () => { const [px, pz] = at2(0, 0.55); box(M.iron, px, 0.95, pz, 1.7, 1.9, 1.1, ry); box(M.rust, px, 1.95, pz, 1.8, 0.12, 1.2, ry); const [dx, dz] = at2(0, 1.11); box(M.black, dx, 0.9, dz, 0.9, 0.7, 0.02, ry); const [ex, ez] = at2(0, 1.12); box(M.ember, ex, 0.75, ez, 0.82, 0.2, 0.01, ry); const [hx, hz] = at2(0.62, 1.2); box(M.iron, hx, 1.0, hz, 0.06, 0.8, 0.5, ry + 0.9); const [fx, fz] = at2(0, 1.5); fixtures.push({ x: fx, y: 0.9, z: fz, kind: 'fire', fate: 9, cur: 0, dip: 0, col: 0xff6a20 }); solidLocal(px, pz, ry, 1.75, 1.15); navBlock.add(r * W + c); return true; };
    const bagGurney = () => { const r2 = gurney(); const [px, pz] = at2(0, 0.48); const Lb = local(px, pz, ry + Math.PI / 2); mg.add(M.bag, CAP_BAG, mtx(px, 1.0, pz, ry + Math.PI / 2, 0.28, 0.85, 0.22, 0, Math.PI / 2)); return r2; };
    const labBench = () => { const [px, pz] = at2(0, 0.4); box(M.paint, px, 0.45, pz, 1.7, 0.9, 0.75, ry); box(M.black, px, 0.92, pz, 1.74, 0.04, 0.8, ry); for (let i = 0; i < 5; i++) { const [gx, gz] = at2(R(-0.7, 0.7), R(0.2, 0.6)); cyl(rnd() < 0.5 ? M.jar : M.glass, gx, 1.02, gz, R(0.03, 0.06), R(0.1, 0.25)); } if (rnd() < 0.4) decalFloor(M.splat, px, pz + 0.6, 1.2); solidLocal(px, pz, ry, 1.75, 0.8); return true; };
    const jarShelf = () => { const [px, pz] = at2(0, 0.22); for (const s2 of [-0.78, 0.78]) { const [qx, qz] = at2(s2, 0.22); box(M.metal, qx, 1.0, qz, 0.04, 2.0, 0.42, ry); } for (let i = 0; i < 4; i++) { box(M.metal, px, 0.3 + i * 0.5, pz, 1.6, 0.025, 0.42, ry); for (let k = 0; k < 4; k++) if (rnd() < 0.8) { const [bx, bz] = at2(-0.55 + k * 0.37, 0.22); const hh = R(0.2, 0.32); cyl(M.jar, bx, 0.32 + i * 0.5 + hh / 2, bz, 0.08, hh); mg.add(rnd() < 0.5 ? M.skinOrg : M.coal, SPH, mtx(bx, 0.32 + i * 0.5 + hh * 0.45, bz, 0, 0.05, 0.06, 0.05)); } } solidLocal(px, pz, ry, 1.65, 0.45); return true; };
    switch (kind) {
      case 'office': return p < 0.42 ? desk() : p < 0.62 ? fileCab() : p < 0.78 ? shelf('files') : false;
      case 'store': return p < 0.35 ? shelf() : p < 0.6 ? crates() : p < 0.7 ? barrel() : false;
      case 'hall': return p < 0.25 ? bench() : p < 0.32 ? fileCab() : false;
      case 'corr': return p < 0.12 && deep ? wheelchair() : p < 0.2 ? bench() : p < 0.26 && deep ? gurney() : false;
      case 'hosp': return p < 0.2 ? gurney() : p < 0.3 ? wheelchair() : p < 0.36 ? bench() : false;
      case 'ward': case 'dorm': return p < 0.35 ? nightstand() : p < 0.45 ? chair(...at2(0, 0.4), ry + R(-1, 1), rnd() < 0.4) || true : p < 0.55 ? wheelchair() : false;
      case 'day': return p < 0.3 ? bench() : p < 0.45 ? shelf() : p < 0.55 ? chair(...at2(0, 0.5), ry + R(-2, 2), rnd() < 0.5) || true : false;
      case 'bath': case 'hydro': return p < 0.35 ? tub() : p < 0.6 ? sink() : p < 0.7 ? toilet() : false;
      case 'ante': return p < 0.4 ? crates() : p < 0.6 ? shelf() : false;
      case 'sewer': return pipes() || (p < 0.12 ? barrel() : false);
      case 'pump': return p < 0.3 ? barrel() : p < 0.5 ? crates() : (pipes(), false);
      case 'cell': return p < 0.5 ? toilet() : false;
      case 'cellhall': return p < 0.1 ? bench() : false;
      case 'guard': return p < 0.35 ? desk() : p < 0.55 ? fileCab() : p < 0.65 ? switchboard() : false;
      case 'op': return p < 0.3 ? shelf() : p < 0.5 ? sink() : p < 0.62 ? fileCab() : false;
      case 'morgue': return p < 0.5 ? body() : p < 0.65 ? fileCab() : false;
      case 'pharm': return p < 0.6 ? shelf('files') : p < 0.75 ? desk() : false;
      case 'elec': return p < 0.3 ? switchboard() : p < 0.5 ? gurney() : false;
      case 'attic': return p < 0.25 ? crates() : p < 0.4 ? covered() : p < 0.5 ? trunk() : p < 0.58 ? bedframe() : p < 0.66 ? (hangSheet(...at2(R(-0.4, 0.4), 0.8)), false) : false;
      case 'archive': return p < 0.7 ? shelf('files') : p < 0.8 ? fileCab() : false;
      case 'linen': return p < 0.45 ? linenShelf() : p < 0.6 ? (hangSheet(...at2(0, 0.7)), false) : false;
      case 'boiler': return (pipes(), p < 0.2 ? gauge() : p < 0.35 ? barrel() : false);
      case 'oven': return p < 0.55 ? oven() : p < 0.75 ? bagGurney() : false;
      case 'coal': return p < 0.4 ? crates() : p < 0.55 ? barrel() : false;
      case 'lab': return p < 0.4 ? labBench() : p < 0.65 ? jarShelf() : p < 0.75 ? sink() : false;
      case 'cage': return p < 0.35 ? crates() : p < 0.55 ? bagGurney() : false;
      case 'tanks': return p < 0.35 ? jarShelf() : p < 0.5 ? switchboard() : false;
      case 'chapel': return p < 0.5 ? candle() : false;
      case 'tower': return p < 0.3 ? crates() : p < 0.5 ? candle() : false;
      case 'yard': return p < 0.2 ? bench() : false;
      default: return false;
    }
  }
  function centerProp(kind, x, z, c, r) {
    const p = rnd(), ry = pick([0, Math.PI / 2]) + R(-0.2, 0.2);
    const L = local(x, z, ry);
    if (kind === 'day' && p < 0.5) { box(M.wood, x, 0.74, z, 1.4, 0.05, 0.9, ry); for (const [lx, lz] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) { const [qx, qz] = L(lx, lz); box(M.woodD, qx, 0.36, qz, 0.05, 0.72, 0.05, ry); } for (const s of [-1, 1]) chair(...L(R(-0.3, 0.3), s * 0.75), ry + (s > 0 ? Math.PI : 0) + R(-0.4, 0.4), rnd() < 0.35); paperStack(x, 0.77, z, 3); solidLocal(x, z, ry, 1.45, 0.95); return true; }
    if ((kind === 'hosp' || kind === 'op' || kind === 'elec') && p < 0.45) { box(M.steel, x, 0.85, z, 2.0, 0.06, 0.7, ry); box(M.leather, x, 0.92, z, 1.9, 0.08, 0.62, ry); for (const [lx, lz] of [[-0.9, -0.3], [0.9, -0.3], [-0.9, 0.3], [0.9, 0.3]]) { const [qx, qz] = L(lx, lz); box(M.steel, qx, 0.42, qz, 0.04, 0.84, 0.04, ry); } for (const s of [-1, 1]) { const [qx, qz] = L(s * 0.6, 0.36); box(M.leather, qx, 0.98, qz, 0.08, 0.04, 0.3, ry); } if (kind === 'op') { cyl(M.steel, x, 2.6, z, 0.02, 1.4); mg.add(M.steel, SPH, mtx(x, 2.0, z, 0, 0.32, 0.1, 0.32)); fixtures.push({ x, y: 1.9, z, kind: 'oplamp', fate: 3, cur: 0, dip: 0, col: 0xfff4e0 }); } decalFloor(M.blood, x + R(-0.5, 0.5), z + R(-0.5, 0.5), 1.4); solidLocal(x, z, ry, 2.0, 0.72); return true; }
    if (kind === 'archive' && p < 0.75) { const ax = rnd() < 0.5 ? 0 : Math.PI / 2, L2 = local(x, z, ax); for (const sd of [-1, 1]) { const [qx, qz] = L2(0, sd * 0.22); box(M.metal, qx, 1.1, qz, 1.9, 2.2, 0.03, ax); for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) if (rnd() < 0.8) { const [bx, bz] = L2(-0.76 + k * 0.38, sd * 0.38); const hh = R(0.2, 0.34); box(pick([M.box, M.woodL, M.green, M.paper]), bx, 0.12 + i * 0.44 + hh / 2, bz, 0.3, hh, 0.28, ax + R(-0.1, 0.1)); } } for (let i = 0; i < 6; i++) box(M.metal, x, 0.1 + i * 0.44, z, 1.9, 0.025, 0.8, ax); solidLocal(x, z, ax, 1.95, 0.82); return true; }
    if (kind === 'attic' && p < 0.35) { box(M.woodD, x, 1.35, z, 0.22, 2.7, 0.22); box(M.woodD, x, 2.55, z, 2.0, 0.2, 0.2, ry); if (rnd() < 0.5) covered2(x + R(-0.5, 0.5), z + R(-0.5, 0.5)); addSolid(x, z, 0.26, 0.26); return true; }
    if ((kind === 'attic' || kind === 'linen') && p < 0.48) { hangSheet(x + R(-0.4, 0.4), z + R(-0.4, 0.4)); if (rnd() < 0.5) hangSheet(x + R(-0.6, 0.6), z + R(-0.6, 0.6)); return false; }
    if (kind === 'boiler' && p < 0.45) { cyl(M.rust, x, 1.9, z, 1.0, 3.8); cyl(M.iron, x, 3.85, z, 0.6, 0.2); cyl(M.pipe, x, 4.7, z, 0.2, 1.7); const [dx, dz] = L(0, 1.01); box(M.iron, dx, 0.9, dz, 0.7, 0.6, 0.06, ry); box(M.ember, dx, 0.8, dz + 0.0, 0.5, 0.18, 0.07, ry); const [fx, fz] = L(0, 1.4); fixtures.push({ x: fx, y: 0.9, z: fz, kind: 'fire', fate: 9, cur: 0, dip: 0, col: 0xff6a20 }); addSolid(x, z, 2.1, 2.1); return true; }
    if (kind === 'coal' && p < 0.5) { mg.add(M.coal, new THREE.ConeGeometry(1, 1, 9), mtx(x + R(-0.3, 0.3), 0.45, z + R(-0.3, 0.3), R(0, 3), R(1.1, 1.6), R(0.7, 1.2), R(1.1, 1.6))); addSolid(x, z, 1.6, 1.6); return true; }
    if (kind === 'lab' && p < 0.45) { box(M.paint, x, 0.45, z, 1.8, 0.9, 0.9, ry); box(M.black, x, 0.92, z, 1.84, 0.04, 0.94, ry); for (let i = 0; i < 6; i++) { const [gx, gz] = L(R(-0.75, 0.75), R(-0.35, 0.35)); cyl(rnd() < 0.5 ? M.jar : M.glass, gx, 1.02, gz, R(0.03, 0.07), R(0.1, 0.3)); } if (rnd() < 0.5) decalFloor(M.blood, x, z, 1.6); solidLocal(x, z, ry, 1.85, 0.95); return true; }
    if (kind === 'tanks' && p < 0.4) { cyl(M.iron, x, 0.15, z, 0.72, 0.3); cyl(M.iron, x, 2.75, z, 0.72, 0.2); cyl(M.liquid, x, 1.45, z, 0.62, 2.3); corpse(x, z, R(0, TAU), 'float', 0.15); const tg = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.4, 24, 1, true), M.glass); tg.position.set(x, 1.45, z); group.add(tg); fixtures.push({ x, y: 1.2, z, kind: 'tank', fate: (c + r) % 10, cur: 0, dip: 0, col: 0x50ff90 }); addSolid(x, z, 1.4, 1.4); return true; }
    if (kind === 'cage' && p < 0.3) { for (let i = 0; i < 8; i++) { const a2 = i / 8 * TAU; cyl(M.iron, x + Math.cos(a2) * 0.6, 0.6, z + Math.sin(a2) * 0.6, 0.015, 1.2, 0, 0, 0, CYL6); } box(M.iron, x, 1.2, z, 1.25, 0.04, 1.25, 0); box(M.iron, x, 0.02, z, 1.25, 0.04, 1.25, 0); decalFloor(M.blood, x, z, 1.4); addSolid(x, z, 1.3, 1.3); return true; }
    if (kind === 'pump' && p < 0.4) { cyl(M.rust, x, 0.9, z, 0.6, 1.8); cyl(M.dark, x, 1.85, z, 0.4, 0.15); mg.add(M.rust, TOR, mtx(x, 1.2, z + 0.65, 0, 0.3, 0.3, 0.3)); addSolid(x, z, 1.3, 1.3); return true; }
    if (kind === 'yard' && p < 0.25) { cyl(M.bark, x, 2.0, z, 0.18, 4.0); for (let i = 0; i < 9; i++) mg.add(M.bark, CYL6, mtx(x, 3.2 + i * 0.25, z, R(0, TAU), 0.05, 2.2, 0.05, R(0.6, 1.2), 0)); addSolid(x, z, 0.5, 0.5); return true; }
    if (kind === 'yard' && p < 0.32) { cyl(M.iron, x, 1.8, z, 0.06, 3.6); box(M.dark, x, 3.7, z, 0.36, 0.4, 0.36); fixtures.push({ x, y: 3.6, z, kind: 'post', fate: (c * 3 + r) % 10, cur: 0, dip: 0, col: 0xffd8a0 }); addSolid(x, z, 0.2, 0.2); return true; }
    if ((kind === 'hall' || kind === 'cellhall') && p < 0.12) { box(M.stone ? M.paint : M.paint, x, 2.2, z, 0.5, 4.4, 0.5); addSolid(x, z, 0.52, 0.52); return true; }
    if (kind === 'store' && p < 0.3) { box(M.box, x, 0.35, z, 0.7, 0.7, 0.7, ry); box(M.box, x + 0.1, 0.95, z, 0.5, 0.5, 0.5, ry + 0.4); addSolid(x, z, 0.8, 0.8); return true; }
    return false;
  }

  // ---------- Leichen ----------
  { let want = lv.bodies != null ? lv.bodies : 4; const cand = [];
    for (const room of rooms) { if (room.st.props === 'yard' || room.st.props === 'chapel') continue; for (const [c, r] of room.cells) { if (special(c, r) || used.has(key(c, r)) || nearDoor(c, r)) continue; const wd = DIRS.find(([dc, dr]) => at(c + dc, r + dr) === '#'); cand.push([c, r, wd]); } }
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    for (const [c, r, wd] of cand) {
      if (want <= 0) break; if (used.has(key(c, r))) continue;
      if (wd && rnd() < 0.6) { const ry = Math.atan2(-wd[0], -wd[1]); corpse(G.cx(c) + wd[0] * 0.62, G.cz(r) + wd[1] * 0.62, ry, 'sit'); decalWall(M.smear, c, r, wd[0], wd[1], 1.0, 1.4, 0.9); addSolid(G.cx(c) + wd[0] * 0.4, G.cz(r) + wd[1] * 0.4, 0.7, 0.7); }
      else { const ry = R(0, TAU); corpse(G.cx(c), G.cz(r), ry, rnd() < 0.5 ? 'lie' : 'face'); }
      used.add(key(c, r)); want--;
    }
  }

  // ---------- Kapelle: Altar und Fenster ----------
  if (lv.id === 'kapelle') {
    const ax = G.cx(8) + 0.4, az = G.cz(14);
    box(M.stone || M.paint, ax, 0.5, az, 0.9, 1.0, 2.6); box(M.sheet, ax, 1.01, az, 0.96, 0.02, 2.7); for (const s of [-0.9, 0.9]) { cyl(M.brass, ax, 1.25, az + s, 0.03, 0.45); cyl(M.wax, ax, 1.55, az + s, 0.03, 0.18); fixtures.push({ x: ax, y: 1.7, z: az + s, kind: 'candle', fate: 9, cur: 0, dip: 0, col: 0xffa040 }); }
    addSolid(ax, az, 1.0, 2.7);
    // Kronleuchter über dem Mittelgang
    for (const cxI of [11, 15, 19]) { const x = G.cx(cxI), z = G.cz(14), y = 4.6; cyl(M.black, x, (y + 7) / 2, z, 0.008, 7 - y); mg.add(M.iron, TOR, mtx(x, y, z, 0, 0.7, 0.7, 0.7, Math.PI / 2)); for (let i = 0; i < 8; i++) { const a2 = i / 8 * TAU, px = x + Math.cos(a2) * 0.7, pz = z + Math.sin(a2) * 0.7; cyl(M.wax, px, y + 0.1, pz, 0.02, 0.16); fixtures.push({ x: px, y: y + 0.22, z: pz, kind: 'candle', fate: 9, cur: 0, dip: 0, col: 0xffa040, quiet: true }); } fixtures.push({ x, y: y + 0.1, z, kind: 'chand', fate: 9, cur: 0, dip: 0, col: 0xffb060 }); }
    // hohe Spitzbogenfenster mit Mondlicht
    for (const zz of [9, 12, 15, 18]) for (const [xx, dir] of [[8, -1], [22, 1]]) { if (at(xx + dir, zz) !== '#') continue; const x = G.cx(xx) + dir * 0.985, z = G.cz(zz); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.18, 0.24, 0.36) })); m.position.set(x, 4.0, z); m.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2; group.add(m); for (const yy of [2.6, 3.5, 4.4, 5.2]) box(M.iron, x - dir * 0.01, yy, z, 0.03, 0.04, 1.1, 0);
      // Mondlicht fällt schräg durch das Fenster
      const bg = new THREE.PlaneGeometry(7, 3.2).rotateY(Math.PI / 2), bg2 = new THREE.PlaneGeometry(1.0, 7).rotateX(-Math.PI / 2); const beam = new THREE.Group(); beam.add(new THREE.Mesh(bg, beamMat()), new THREE.Mesh(bg2, beamMat())); beam.position.set(x - dir * 2.85, 2.7, z); beam.rotation.order = 'YXZ'; beam.rotation.set(0.62, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0); beam.renderOrder = 6; group.add(beam);
      fixtures.push({ x: x - dir * 1.6, y: 3.2, z, kind: 'moon', fate: 9, cur: 0, dip: 0, col: 0x8aa8e0 }); }
  }

  // ---------- Leuchten ----------
  const lamps = [];
  for (const room of rooms) {
    const st = room.st; if (st.lamp === 'none' || st.lamp === 'candle') continue;
    for (const [c, r] of room.cells) {
      if (at(c, r) === '~') continue;
      const x = G.cx(c), z = G.cz(r), sp = st.lamp === 'cage' ? 6.5 : 5.2;
      if (lamps.some(l => (l.x - x) ** 2 + (l.z - z) ** 2 < sp * sp)) continue;
      let open = 0; for (const [dc, dr] of DIRS) if (isRoom(at(c + dc, r + dr))) open++;
      const ns = isRoom(at(c, r - 1)) && isRoom(at(c, r + 1)) && !(isRoom(at(c - 1, r)) && isRoom(at(c + 1, r)));
      const h = st.h, fate = Math.floor(rnd() * 10);
      if (st.lamp === 'cage') { // Käfiglampe an der Wand
        const wd = DIRS.find(([dc, dr]) => at(c + dc, r + dr) === '#'); if (!wd) continue;
        const lx = x + wd[0] * 0.9, lz = z + wd[1] * 0.9;
        box(M.dark, lx + wd[0] * 0.06, 2.3, lz + wd[1] * 0.06, 0.14, 0.18, 0.14);
        for (let i = 0; i < 4; i++) mg.add(M.iron, CYL6, mtx(lx + Math.cos(i * 1.57) * 0.08, 2.2, lz + Math.sin(i * 1.57) * 0.08, 0, 0.008, 0.2, 0.008));
        const f = { x: lx, y: 2.18, z: lz, kind: 'cage', fate, cur: 0, dip: 0, col: 0xffc888 }; fixtures.push(f); lamps.push(f);
      } else if (st.lamp === 'globe') {
        { const dr = Math.min(0.95, h * 0.22); cyl(M.black, x, h - dr / 2, z, 0.006, dr); cyl(M.brass, x, h - 0.02, z, 0.06, 0.03); }
        const f = { x, y: h - Math.min(0.95, h * 0.22), z, kind: 'globe', fate, cur: 0, dip: 0, col: 0xffe0b0, h }; fixtures.push(f); lamps.push(f);
      } else {
        const ry = ns ? Math.PI / 2 : 0, L = local(x, z, ry);
        for (const s of [-0.5, 0.5]) { const [px, pz] = L(s, 0); cyl(M.black, px, h - 0.2, pz, 0.005, 0.4); }
        box(M.paint, x, h - 0.42, z, 1.3, 0.06, 0.24, ry); box(M.dark, x, h - 0.46, z, 1.24, 0.02, 0.2, ry);
        const f = { x, y: h - 0.5, z, kind: 'tube', ry, fate, cur: 0, dip: 0, col: 0xd8ecff, h }; fixtures.push(f); lamps.push(f);
      }
    }
  }
  // Leuchtkörper und Lichtkegel als Instanzen (ein Zeichenaufruf je Art)
  const emitGeo = { fire: new THREE.SphereGeometry(0.01, 4, 3), tank: new THREE.SphereGeometry(0.01, 4, 3), tube: new THREE.BoxGeometry(1.18, 0.04, 0.09), globe: new THREE.SphereGeometry(0.17, 16, 12), cage: new THREE.SphereGeometry(0.06, 10, 8), candle: new THREE.SphereGeometry(0.018, 6, 6), exit: new THREE.BoxGeometry(0.7, 0.22, 0.04), oplamp: new THREE.CircleGeometry(0.34, 20), post: new THREE.BoxGeometry(0.3, 0.12, 0.3) };
  const inst = {};
  for (const k in emitGeo) {
    const list = fixtures.filter(f => f.kind === k); if (!list.length) continue;
    const m = new THREE.InstancedMesh(emitGeo[k], new THREE.MeshBasicMaterial({ color: 0xffffff }), list.length);
    list.forEach((f, i) => { const o = new THREE.Object3D(); o.position.set(f.x, f.y, f.z); o.rotation.y = f.ry || 0; if (k === 'oplamp') o.rotation.x = Math.PI / 2; if (k === 'exit' && exit) o.rotation.y = exit.ry; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(0)); f.inst = m; f.ii = i; });
    m.frustumCulled = false; group.add(m); inst[k] = m;
  }
  // Volumetrische Lichtkegel unter Röhren und Kugeln
  const coneList = fixtures.filter(f => f.kind === 'tube' || f.kind === 'globe' || f.kind === 'oplamp' || f.kind === 'post');
  let cones = null;
  if (coneList.length) {
    const geo = new THREE.CylinderGeometry(0.35, 1.7, 1, 24, 1, true); geo.translate(0, -0.5, 0);
    const aI = new Float32Array(coneList.length); geo.setAttribute('aI', new THREE.InstancedBufferAttribute(aI, 1));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { tint: { value: new THREE.Color(0.85, 0.92, 1.0) } },
      vertexShader: `attribute float aI; varying float vI; varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ vI=aI; vY=-position.y; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 tint; varying float vI; varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ float edge=pow(abs(dot(vN,vV)),1.6); float a=vI*edge*(1.-vY)*(1.-vY)*.07; gl_FragColor=vec4(tint*a,1.); }` });
    cones = new THREE.InstancedMesh(geo, mat, coneList.length);
    coneList.forEach((f, i) => { const o = new THREE.Object3D(); const len = f.kind === 'post' ? 3.5 : f.y - 0.05; o.position.set(f.x, f.y - 0.02, f.z); o.scale.set(f.kind === 'tube' ? 1.25 : 1, len, f.kind === 'tube' ? 0.85 : 1); o.rotation.y = f.ry || 0; o.updateMatrix(); cones.setMatrixAt(i, o.matrix); f.cone = i; });
    cones.frustumCulled = false; cones.renderOrder = 5; group.add(cones);
  }

  // ---------- Schilder ----------
  for (const s of signs) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshStandardMaterial({ map: AT.plateTex(s.text), roughness: 0.6 })); m.position.set(s.x, s.y, s.z); m.rotation.y = s.ry; group.add(m); }

  // ---------- Tropfen und Rohrleitungen im Kanal ----------
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const ch = at(c, r); if ((ch === '~' || G.zoneOf(c, r) === 'v') && rnd() < 0.12) drips.push({ x: G.cx(c) + R(-0.6, 0.6), z: G.cz(r) + R(-0.6, 0.6) }); }

  mg.build(group); mgNS.build(group, false);
  group.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.castShadow = false; });

  // Nav: blockierte Zellen für Gegner
  return { bodiesAt, G, group, solids, fixtures, doors, hides, drips, exit, water, navBlock, cones, inst, rooms, decals };
}
