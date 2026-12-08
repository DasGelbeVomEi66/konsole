// Kulisse für die Turbo-Arena: Tribünen mit Publikum, Dachring mit Stahlträgern, Flutlicht,
// Banner, Leinwände, Luftschiff und ein Becken unter dem Gleitflug-Abschnitt. Alles eigene Entwürfe.
import * as THREE from '../lib/three.module.min.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

export const ADS = [['TURBO-FLITZER', '#1b5fae', '#ffffff'], ['BLITZREIFEN', '#ffd23d', '#1d1f24'], ['STERNBRAUSE', '#e5242f', '#ffffff'], ['KK-KONSOLE', '#ffffff', '#1b5fae'], ['GLEITWERK', '#2bb673', '#ffffff'], ['FUNKENÖL', '#1d1f24', '#ffb02e']];

function tex(w, h, draw, rep = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function adTex(flip) {
  const t = tex(2048, 64, (c, w, h) => {
    const sw = w / ADS.length;
    ADS.forEach(([s, bg, fg], i) => {
      c.fillStyle = bg; c.fillRect(i * sw, 0, sw, h);
      c.fillStyle = fg; c.font = '900 40px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, i * sw + sw / 2, h / 2 + 2);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(i * sw, 0, 4, h);
    });
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, w, 4); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, h - 4, w, 4);
  });
  if (flip) t.repeat.x = -1;
  return t;
}

// Leuchtschrift-Logo der Arena (eigener Entwurf: Blitz im Ring)
function logo(c, x, y, s) {
  c.save(); c.translate(x, y);
  c.lineWidth = s * 0.12; c.strokeStyle = '#ffd23d'; c.beginPath(); c.arc(0, 0, s * 0.5, 0, TAU); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(s * 0.08, -s * 0.38); c.lineTo(-s * 0.2, s * 0.06); c.lineTo(-s * 0.01, s * 0.06); c.lineTo(-s * 0.1, s * 0.38); c.lineTo(s * 0.22, -s * 0.08); c.lineTo(s * 0.02, -s * 0.08); c.closePath(); c.fill();
  c.restore();
}

export function buildStadium(o) {
  const { group, anim, N, P, R, T, HW, GAP, outer, baseY, cx, cz, def } = o;
  const SEG = 160, raw = new Array(SEG).fill(0);
  for (let k = 0; k < N; k += 3) for (const sd of [-1, 1]) {
    const off = sd * (outer(sd < 0 ? 0 : 1, k) + 2), x = P[k].x + R[k].x * off - cx, z = P[k].z + R[k].z * off - cz;
    const a = Math.floor((((Math.atan2(z, x) / TAU) % 1) + 1) % 1 * SEG) % SEG; raw[a] = Math.max(raw[a], Math.hypot(x, z));
  }
  let rr = raw.map((_, i) => { let m = 0; for (let d = -5; d <= 5; d++) m = Math.max(m, raw[(i + d + SEG) % SEG]); return m + 24; });
  for (let p = 0; p < 10; p++) rr = rr.map((v, i) => Math.max(v, (rr[(i - 1 + SEG) % SEG] + v * 2 + rr[(i + 1) % SEG]) / 4));
  const dirs = rr.map((_, i) => { const a = i / SEG * TAU; return [Math.cos(a), Math.sin(a)]; });
  const at = (i, r, y) => { const f = ((i % SEG) + SEG) % SEG, j = Math.floor(f), t = f - j, a = f / SEG * TAU, rad = rr[j] * (1 - t) + rr[(j + 1) % SEG] * t + r; return [cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad]; };
  const radiusAt = (x, z) => { const a = Math.floor((((Math.atan2(z - cz, x - cx) / TAU) % 1) + 1) % 1 * SEG) % SEG; return rr[a]; };

  // Mehrere Ringstreifen in einer Geometrie: strips = [[r0, y0, r1, y1], …]
  function rings(strips, mat, uScale, every = 1, onlyEvery) {
    const pos = [], uv = [], idx = [];
    for (const [r0, y0, r1, y1] of strips) {
      const base = pos.length / 3; let s = 0;
      for (let i = 0; i <= SEG; i++) {
        const a = at(i, r0, y0), b = at(i, r1, y1); pos.push(...a, ...b);
        if (i) { const pa = at(i - 1, r0, y0); s += Math.hypot(a[0] - pa[0], a[2] - pa[2]); }
        uv.push(s / uScale, 0, s / uScale, 1);
        if (i < SEG && (!onlyEvery || i % every === 0)) { const q = base + i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); return m;
  }

  // Publikum: zwei Bilder (ruhig / jubelnd) übereinander, umgeschaltet über den Texturversatz
  const people = []; for (let x = 4; x < 512; x += rnd(9, 13)) people.push({ x, col: pick(['#e5242f', '#1f6fe0', '#ffd23d', '#2bb673', '#ffffff', '#ff7a3d', '#8a4fd6', '#1d1f24', '#ff6fa8', '#34bdef']), skin: pick(['#f5c9a0', '#e0a878', '#a8704a', '#7a4a2a', '#ffd9b8']), hair: pick(['#2a1a10', '#5a3418', '#d9a441', '#1d1d1d', '#a33a1a']), up: Math.random() < 0.45, jump: rnd(0, 6), flag: Math.random() < 0.08 });
  const crowd = tex(512, 128, (c, w, h) => {
    for (const f of [0, 1]) {
      const y0 = f * 64;
      c.fillStyle = '#2a3140'; c.fillRect(0, y0, w, 64); c.fillStyle = '#34405a'; c.fillRect(0, y0 + 46, w, 18);
      for (const p of people) {
        const j = f && p.up ? p.jump : 0, by = y0 + 26 - j;
        c.fillStyle = p.col; c.beginPath(); c.roundRect(p.x - 5, by + 6, 10, 30, 4); c.fill();
        if (f && p.up) { c.strokeStyle = p.col; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x - 4, by + 10); c.lineTo(p.x - 8, by - 6); c.moveTo(p.x + 4, by + 10); c.lineTo(p.x + 8, by - 6); c.stroke(); c.fillStyle = p.skin; c.beginPath(); c.arc(p.x - 8, by - 7, 2, 0, TAU); c.arc(p.x + 8, by - 7, 2, 0, TAU); c.fill(); }
        c.fillStyle = p.skin; c.beginPath(); c.arc(p.x, by + 2, 4.5, 0, TAU); c.fill();
        c.fillStyle = p.hair; c.beginPath(); c.arc(p.x, by, 4.6, Math.PI, TAU); c.fill();
        if (p.flag) { c.fillStyle = '#ddd'; c.fillRect(p.x + 5, by - 14 - j * 0.5, 1.5, 22); c.fillStyle = f ? '#ffd23d' : '#1f6fe0'; c.fillRect(p.x + 6.5, by - 14 - j * 0.5, 10, 7); }
      }
    }
  });
  crowd.repeat.y = 0.5; crowd.offset.y = 0.5;
  let cheerT = 0; anim.push(t => { const on = Math.floor(t * 2.6) % 2 === 0; crowd.offset.y = on ? 0 : 0.5; cheerT = t; });

  const NT = 16, D = 2.4, RZ = 1.6, Y0 = baseY + 3.2, yTop = Y0 + NT * RZ, rBack = (NT + 1) * D, yRoof = yTop + 9;
  const metal = (c, r = 0.5, m = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide });
  // Bande vor der Tribüne, Tribünenstufen, Rückwand
  rings([[0, baseY, 0, Y0]], new THREE.MeshStandardMaterial({ map: adTex(false), roughness: 0.7, side: THREE.DoubleSide }), 24);
  const risers = [], treads = [[0, Y0, D, Y0]];
  for (let j = 0; j < NT; j++) { risers.push([(j + 1) * D, Y0 + j * RZ, (j + 1) * D, Y0 + (j + 1) * RZ]); treads.push([(j + 1) * D, Y0 + (j + 1) * RZ, (j + 2) * D, Y0 + (j + 1) * RZ]); }
  rings(risers, new THREE.MeshStandardMaterial({ map: crowd, roughness: 0.9, side: THREE.DoubleSide }), 16);
  rings(treads, new THREE.MeshStandardMaterial({ color: '#2c5fb8', roughness: 0.8, side: THREE.DoubleSide }), 10);
  rings([[rBack, baseY, rBack, yRoof]], metal('#c9ced6', 0.8, 0.1), 20);
  // Treppengänge (helle Streifen quer über die Stufen)
  const aisle = new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < SEG; i += 10) { const g = new THREE.BufferGeometry(), p = []; for (let j = 0; j <= NT; j++) { const r = (j + 0.5) * D, y = Y0 + j * RZ + 0.03; const a = at(i, r, y), b = at(i + 0.35, r, y); p.push(...a, ...b); } const id = []; for (let j = 0; j < NT; j++) { const q = j * 2; id.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); group.add(new THREE.Mesh(g, aisle)); }

  // Dachring mit Fachwerkträgern
  rings([[rBack + 2, yRoof, -7, yRoof + 3]], metal('#8d949e', 0.6, 0.5), 30);
  const truss = tex(256, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#e4e8ee'; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 7, w, 7);
    c.strokeStyle = '#e4e8ee'; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= w; x += 32) { c.moveTo(x, 4); c.lineTo(x + 16, h - 4); c.lineTo(x + 32, 4); } c.stroke();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 7, w, 2); c.fillRect(0, h - 9, w, 2);
  });
  const trussMat = new THREE.MeshStandardMaterial({ map: truss, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 });
  rings([[-7, yRoof - 1.5, -7, yRoof + 3]], trussMat, 9);
  {
    const p = [], uv = [], id = [];
    for (let i = 0; i < SEG; i += 5) {
      const a0 = at(i, -7, yRoof - 1.5), a1 = at(i, -7, yRoof + 2.8), b0 = at(i, rBack, yRoof - 5), b1 = at(i, rBack, yRoof - 0.2);
      const L = Math.hypot(a0[0] - b0[0], a0[2] - b0[2]) / 9, q = p.length / 3;
      p.push(...a0, ...a1, ...b0, ...b1); uv.push(0, 0, 0, 1, L, 0, L, 1); id.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, trussMat));
  }
  // Flutlicht am inneren Dachrand
  const glowTex = tex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,250,220,.55)'); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false);
  const lampGeo = new THREE.BoxGeometry(2.4, 1.2, 1.2), lampMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff6d8', emissiveIntensity: 2.2 });
  const lampList = []; for (let i = 2; i < SEG; i += 8) lampList.push(at(i, -7.5, yRoof - 2.4));
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampList.length), ob = new THREE.Object3D();
  lampList.forEach((p, i) => { ob.position.set(...p); ob.lookAt(cx, baseY, cz); ob.updateMatrix(); lamps.setMatrixAt(i, ob.matrix); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff3c8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(...p); s.scale.setScalar(9); group.add(s); });
  group.add(lamps);

  // Hängende Banner
  const bannerTex = ADS.map(([s, bg, fg]) => tex(128, 384, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); logo(c, w / 2, 70, 70); c.save(); c.translate(w / 2, 230); c.rotate(-Math.PI / 2); c.font = '900 40px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.length > 10 ? s.slice(0, 10) : s, 0, 2); c.restore(); }, false));
  const banners = [];
  for (let i = 6, n = 0; i < SEG; i += 8, n++) {
    const p = at(i, -5, yRoof - 7), m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 10.8).translate(0, -5.4, 0), new THREE.MeshStandardMaterial({ map: bannerTex[n % bannerTex.length], side: THREE.DoubleSide, roughness: 0.8 }));
    m.position.set(p[0], yRoof - 1.6, p[2]); m.rotation.y = Math.atan2(cx - p[0], cz - p[2]); m.phase = n; group.add(m); banners.push(m);
  }
  anim.push(t => banners.forEach(b => { b.rotation.x = Math.sin(t * 1.3 + b.phase) * 0.06; }));

  // Leinwände (der Inhalt wird vom Rennen gezeichnet)
  const scv = document.createElement('canvas'); scv.width = 512; scv.height = 256; const sc = scv.getContext('2d');
  const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
  const screen = {
    draw(title, lines) {
      const g = sc.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0d2d63'); g.addColorStop(1, '#06142e'); sc.fillStyle = g; sc.fillRect(0, 0, 512, 256);
      sc.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < 256; y += 4) sc.fillRect(0, y, 512, 1);
      logo(sc, 52, 46, 60); sc.fillStyle = '#ffffff'; sc.font = '900 40px Nunito, Arial, sans-serif'; sc.textAlign = 'left'; sc.textBaseline = 'middle'; sc.fillText(title, 96, 48);
      sc.fillStyle = '#ffd23d'; sc.fillRect(20, 86, 472, 4);
      lines.forEach((l, i) => { sc.fillStyle = i === 0 ? '#ffd23d' : '#e8f1ff'; sc.font = `900 ${i === 0 ? 34 : 30}px Nunito, Arial, sans-serif`; sc.fillText(l, 26, 120 + i * 40); });
      stex.needsUpdate = true;
    },
  };
  screen.draw('TURBO-ARENA', ['Willkommen!', 'Gleich geht es los …']);
  const scrMat = new THREE.MeshBasicMaterial({ map: stex, toneMapped: false }), frameMat = metal('#1d1f24', 0.5, 0.4);
  for (const f of [0.08, 0.36, 0.62, 0.88]) {
    const i = Math.floor(f * SEG), p = at(i, -9, yRoof - 9), yaw = Math.atan2(cx - p[0], cz - p[2]);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(33, 17.5, 1.2), frameMat); fr.position.set(...p); fr.rotation.y = yaw; group.add(fr);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(31, 15.5), scrMat); s.position.set(p[0] + Math.sin(yaw) * 0.65, p[1], p[2] + Math.cos(yaw) * 0.65); s.rotation.y = yaw; group.add(s);
    for (const sd of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), frameMat); rod.position.set(p[0] + Math.cos(yaw) * sd * 12, p[1] + 11.5, p[2] - Math.sin(yaw) * sd * 12); group.add(rod); }
  }

  // Luftschiff über der Dachöffnung
  const blimp = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: '#f2f4f7', roughness: 0.4, metalness: 0.1 })); hull.scale.set(26, 8, 8); blimp.add(hull);
  const side = tex(512, 128, (c, w, h) => { c.fillStyle = '#1b5fae'; c.fillRect(0, 0, w, h); logo(c, 70, h / 2, 90); c.fillStyle = '#fff'; c.font = '900 64px Nunito, Arial, sans-serif'; c.textBaseline = 'middle'; c.fillText('KK-KONSOLE', 130, h / 2 + 4); }, false);
  for (const sd of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(30, 7.5), new THREE.MeshStandardMaterial({ map: side, roughness: 0.6 })); pl.position.z = sd * 7.7; pl.rotation.y = sd < 0 ? Math.PI : 0; blimp.add(pl); }
  for (const [y, z, vert] of [[4.5, 0, 1], [-4.5, 0, 1], [0, 4.5, 0], [0, -4.5, 0]]) { const fin = new THREE.Mesh(vert ? new THREE.BoxGeometry(7, 5, 0.4) : new THREE.BoxGeometry(7, 0.4, 5), new THREE.MeshStandardMaterial({ color: '#e5242f' })); fin.position.set(-23, y, z); blimp.add(fin); }
  const gond = new THREE.Mesh(new THREE.BoxGeometry(8, 2.2, 3), new THREE.MeshStandardMaterial({ color: '#2a2f38' })); gond.position.y = -8.5; blimp.add(gond);
  group.add(blimp);
  const rMin = Math.min(...rr);
  anim.push(t => { const a = t * 0.05; blimp.position.set(cx + Math.cos(a) * rMin * 0.55, yRoof + 55 + Math.sin(t * 0.4) * 2, cz + Math.sin(a) * rMin * 0.55); blimp.rotation.y = -a - Math.PI / 2; });

  // Fahnenmasten im Innenfeld
  const poleMat = metal('#d9dde2', 0.4, 0.8), flagCols = ['#1f6fe0', '#ffd23d', '#e5242f', '#2bb673', '#ffffff'];
  const flags = [];
  for (let n = 0, tries = 0; n < 26 && tries < 2000; tries++) {
    const x = cx + rnd(-1, 1) * rMin, z = cz + rnd(-1, 1) * rMin; if (Math.hypot(x - cx, z - cz) > radiusAt(x, z) - 10) continue;
    let near = Infinity; for (let k = 0; k < N; k += 6) near = Math.min(near, Math.hypot(x - P[k].x, z - P[k].z) - HW[k] - Math.max(outer(0, k), outer(1, k)) + HW[k]);
    if (near < 6 || near > 40) continue;
    const g = new THREE.Group(); g.position.set(x, baseY, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 12, 6), poleMat); pole.position.y = 6; g.add(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2, 6, 1).translate(1.6, 0, 0), new THREE.MeshStandardMaterial({ color: flagCols[n % flagCols.length], side: THREE.DoubleSide, roughness: 0.8 })); fl.position.y = 10.8; g.add(fl); flags.push(fl);
    group.add(g); n++;
  }
  anim.push(t => flags.forEach((f, i) => { f.rotation.y = 0.6 + Math.sin(t * 2 + i) * 0.35; }));

  buildPools(o, false);

  return { screen, cheer: () => cheerT };
}

// Becken unter Gleitflug-Lücken (Stadion: Becken mit Fontänen, Wiese: Teich)
export function buildPools(o, natural) {
  const { group, anim, N, P, T, HW, baseY, def } = o;
  for (const [ga, gb] of def.gaps || []) {
    const k0 = Math.floor(ga * N), k1 = Math.floor(gb * N), km = Math.floor((k0 + k1) / 2);
    const len = Math.hypot(P[k1].x - P[k0].x, P[k1].z - P[k0].z), yaw = Math.atan2(T[km].x, T[km].z);
    const pool = new THREE.Group(); pool.position.set(P[km].x, baseY, P[km].z); pool.rotation.y = yaw; group.add(pool);
    const water = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshPhysicalMaterial({ color: natural ? '#2a8fb0' : '#1aa3e0', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04, emissive: '#05365a', emissiveIntensity: natural ? 0.15 : 0.4 }));
    water.rotation.x = -Math.PI / 2; water.scale.set(HW[km] + 16, len / 2 + 22, 1); water.position.y = 0.2; pool.add(water);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.05, 48), new THREE.MeshStandardMaterial({ color: natural ? '#9a8f80' : '#f2f4f7', roughness: 0.8, side: THREE.DoubleSide }));
    rim.rotation.x = -Math.PI / 2; rim.scale.copy(water.scale); rim.position.y = 0.25; pool.add(rim);
    const jetMat = new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    if (natural) { const lily = new THREE.MeshStandardMaterial({ color: '#3f9a35', roughness: 0.7 }); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, rr = 0.3 + Math.random() * 0.6, l = new THREE.Mesh(new THREE.CircleGeometry(1.2, 10, 0.4, TAU - 0.5), lily); l.rotation.x = -Math.PI / 2; l.position.set(Math.cos(a) * rr * (HW[km] + 14), 0.3, Math.sin(a) * rr * (len / 2 + 20)); pool.add(l); } continue; }
    const jets = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, j = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.9, 1, 8, 1, true).translate(0, 0.5, 0), jetMat); j.position.set(Math.cos(a) * (HW[km] + 10), 0.2, Math.sin(a) * (len / 2 + 15)); j.phase = i; pool.add(j); jets.push(j); }
    anim.push(t => jets.forEach(j => { j.scale.y = 3 + Math.max(0, Math.sin(t * 1.8 + j.phase * 0.7)) * 9; }));
  }

}
