// Gegner in St. Aurel: prozedurale Menschenfiguren mit Knochenhierarchie und Gangarten.
// insasse: Patient im Kittel, hinkt, zuckt · blind: verbundene Augen, gebückt, tastet
// lang: über zwei Meter, Sack über dem Kopf, lange Arme · waerter: Uniform, Mütze, Taschenlampe
import * as THREE from '../../lib/three.module.min.js';
import { skinTex, clothTex } from './asylum-tex.js';

const TAU = Math.PI * 2;
let MATS = null;
function mats() {
  if (MATS) return MATS;
  const std = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.75 }, o));
  const sack = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#6a5a40'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 3) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i, 0, 1, 128); x.fillRect(0, i, 128, 1); } for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(60,10,6,${Math.random() * 0.5})`; x.beginPath(); x.arc(Math.random() * 128, Math.random() * 128, Math.random() * 18, 0, TAU); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  MATS = {
    skin: std({ map: skinTex([172, 156, 142]), roughness: 0.6 }), skinP: std({ map: skinTex([186, 182, 174]), roughness: 0.55 }), skinD: std({ map: skinTex([150, 120, 100]), roughness: 0.6 }),
    gown: std({ map: clothTex([176, 186, 176], true), roughness: 0.95, side: THREE.DoubleSide }), gownD: std({ map: clothTex([120, 118, 104]), roughness: 0.95, side: THREE.DoubleSide }),
    uniform: std({ map: clothTex([60, 64, 70]), roughness: 0.85 }), pants: std({ color: '#2a2c30', roughness: 0.85 }), shoe: std({ color: '#141210', roughness: 0.5 }),
    bandage: std({ map: clothTex([200, 192, 170]), roughness: 0.95 }), sack: std({ map: sack, roughness: 1 }), cap: std({ color: '#1c1e22', roughness: 0.6 }), brass: std({ color: '#a08040', metalness: 0.9, roughness: 0.3 }),
    mouth: std({ color: '#180806', roughness: 0.4 }), teeth: std({ color: '#b8ae90', roughness: 0.4 }), nail: std({ color: '#8a7a60', roughness: 0.5 }),
    eye: new THREE.MeshStandardMaterial({ color: '#d8d4c4', roughness: 0.15, emissive: new THREE.Color('#fff2d0'), emissiveIntensity: 0 }),
    rope: std({ color: '#4a3a24', roughness: 1 }), lamp: std({ color: '#222', metalness: 0.7, roughness: 0.4 }), lens: new THREE.MeshBasicMaterial({ color: '#fff4d8' }),
  };
  for (const k in MATS) MATS[k].name = k;
  return MATS;
}
const CAP = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
const BLOODY = new Map();
// Kopie der Hauttextur mit Blut an Händen, Mund und Unterarmen
function bloodied(mat) {
  if (BLOODY.has(mat)) return BLOODY.get(mat);
  const src = mat.map.image, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  for (let i = 0; i < 14; i++) { const px = Math.random() * c.width, py = Math.random() * c.height, r = 8 + Math.random() * 40, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(70,4,3,.85)'); g.addColorStop(1, 'rgba(70,4,3,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(60,3,2,.7)'; x.fillRect(Math.random() * c.width, Math.random() * c.height * 0.6, 2 + Math.random() * 4, 20 + Math.random() * 60); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = mat.clone(); m.map = t; m.roughness = 0.45; BLOODY.set(mat, m); return m;
}

export function makeInmate(type = 'insasse', seed = 1) {
  const M = mats();
  const rnd = (() => { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const S = type === 'lang' ? 1.24 : type === 'waerter' ? 1.04 : type === 'blind' ? 0.96 : 1.0;
  const thin = type === 'lang' ? 0.78 : type === 'waerter' ? 1.15 : 0.95;
  const skin0 = type === 'blind' ? M.skinP : type === 'waerter' ? M.skin : rnd() < 0.5 ? M.skin : M.skinD;
  const skin = type === 'waerter' ? skin0 : bloodied(skin0);
  const top = type === 'waerter' ? M.uniform : type === 'lang' ? M.gownD : M.gown;
  const legM = type === 'waerter' ? M.pants : skin;
  const root = new THREE.Group();
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; };
  const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  const hipH = 0.95 * S;
  const hips = joint(root, 0, hipH, 0);
  const spine = joint(hips, 0, 0.08 * S, 0);
  mesh(CAP(0.155 * thin, 0.18 * S), top, spine, 0, 0.12 * S, 0, 1.1, 1, 0.78);
  const chest = joint(spine, 0, 0.3 * S, 0);
  mesh(CAP(0.17 * thin, 0.16 * S), top, chest, 0, 0.06 * S, 0, 1.15, 1, 0.72);
  // Kittel oder Uniformrock: Kegel von der Brust bis unter die Knie
  if (type !== 'waerter') {
    const sg = new THREE.CylinderGeometry(0.2 * thin, 0.29 * thin, 0.75 * S, 22, 3, true), pa = sg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < -0.3 * S) { pa.setY(i, y + rnd() * 0.16 * S); pa.setX(i, pa.getX(i) * (1 + (rnd() - 0.5) * 0.25)); pa.setZ(i, pa.getZ(i) * (1 + (rnd() - 0.5) * 0.25)); } else if (y < 0.2) { pa.setX(i, pa.getX(i) * (1 + (rnd() - 0.5) * 0.08)); } }
    sg.computeVertexNormals(); const skirt = mesh(sg, top, hips, 0, -0.2 * S, 0, 1, 1, 0.8); skirt.rotation.x = 0.03;
  }
  else { mesh(new THREE.CylinderGeometry(0.17 * thin, 0.18 * thin, 0.08, 14), M.shoe, hips, 0, 0.05, 0, 1, 1, 0.75); mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), M.brass, hips, 0, 0.05, 0.13); }
  const neck = joint(chest, 0, 0.22 * S, 0);
  mesh(CAP(0.05 * thin, 0.06 * S), skin, neck, 0, 0.04 * S, 0);
  const head = joint(neck, 0, 0.12 * S, 0.01);
  const skull = mesh(new THREE.SphereGeometry(0.105, 18, 14), type === 'lang' ? M.sack : skin, head, 0, 0.07, 0, 0.92, type === 'lang' ? 1.25 : 1.12, 1.0);
  const eyes = [], eyeM = M.eye.clone();
  if (type === 'lang') { mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 14), M.rope, head, 0, -0.03, 0, 1, 1, 1).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.012, 8, 6), eyeM, head, s * 0.035, 0.09, 0.098); eyes.push(e); } }
  else {
    mesh(new THREE.SphereGeometry(0.06, 12, 8), skin, head, 0, -0.005, 0.045, 1, 0.8, 1); // Kiefer
    const jaw = joint(head, 0, 0.0, 0.03); mesh(new THREE.BoxGeometry(0.055, 0.035, 0.02), M.mouth, jaw, 0, -0.005, 0.066); mesh(new THREE.BoxGeometry(0.05, 0.008, 0.01), M.teeth, jaw, 0, 0.012, 0.07);
    mesh(new THREE.SphereGeometry(0.018, 8, 6), skin, head, 0, 0.055, 0.105, 0.8, 1, 1.3); // Nase
    for (const s of [-1, 1]) {
      mesh(new THREE.SphereGeometry(0.024, 10, 8), M.mouth, head, s * 0.036, 0.085, 0.088, 1, 0.8, 0.6);
      if (type === 'insasse' || type === 'waerter') { const e = mesh(new THREE.SphereGeometry(0.012, 8, 6), eyeM, head, s * 0.036, 0.085, 0.096); eyes.push(e); }
      mesh(new THREE.SphereGeometry(0.02, 8, 6), skin, head, s * 0.1, 0.06, 0, 0.5, 1, 0.8); // Ohren
    }
    if (type === 'blind') mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.05, 18, 1, true), M.bandage, head, 0, 0.088, 0.008, 1, 1, 0.98);
    if (type === 'waerter') { mesh(new THREE.CylinderGeometry(0.11, 0.105, 0.07, 16), M.cap, head, 0, 0.16, 0); mesh(new THREE.BoxGeometry(0.17, 0.012, 0.09), M.cap, head, 0, 0.13, 0.09); }
    if (type === 'insasse' && rnd() < 0.6) for (let i = 0; i < 14; i++) { const a2 = rnd() * Math.PI * 1.6 - Math.PI * 0.3 + Math.PI, hs = mesh(CAP(0.006, 0.12 + rnd() * 0.14), M.mouth, head, Math.sin(a2) * 0.085, 0.12, Math.cos(a2) * 0.085); hs.rotation.set(Math.cos(a2) * 0.5, 0, -Math.sin(a2) * 0.5); }
    if (type === 'insasse') for (let i = 0; i < 3; i++) { const st = mesh(new THREE.BoxGeometry(0.004, 0.004, 0.06), M.mouth, head, -0.03 + i * 0.03, 0.17, 0.02); st.rotation.y = 0.2; }
  }
  // Arme
  const armLen = (type === 'lang' ? 0.36 : 0.29) * S;
  const arms = [-1, 1].map(s => {
    const sh = joint(chest, s * 0.2 * thin, 0.15 * S, 0);
    mesh(CAP(0.054 * thin, armLen * 0.85), top === M.uniform ? M.uniform : skin, sh, 0, -armLen / 2, 0); mesh(new THREE.SphereGeometry(0.047 * thin, 10, 8), type === 'waerter' ? M.uniform : skin, sh, 0, -armLen, 0);
    if (type !== 'waerter') mesh(CAP(0.055 * thin, 0.06), top, sh, 0, -0.02, 0);
    const el = joint(sh, 0, -armLen, 0);
    { const fa = mesh(CAP(0.044 * thin, armLen * 0.85), type === 'waerter' ? M.uniform : skin, el, 0, -armLen / 2, 0); fa.scale.set(1, 1, 0.85); }
    const hand = joint(el, 0, -armLen, 0);
    mesh(new THREE.SphereGeometry(0.045, 10, 8), skin, hand, 0, -0.045, 0, 0.9, 1.15, 0.45);
    const fl = type === 'lang' ? 0.11 : 0.06;
    for (let i = 0; i < 4; i++) { const f = mesh(CAP(0.009, fl), skin, hand, -0.026 + i * 0.017, -0.09 - fl / 2, 0.005); f.rotation.x = 0.2; }
    return { sh, el, hand, s };
  });
  // Beine
  const legLen = 0.45 * S;
  const legs = [-1, 1].map(s => {
    const th = joint(hips, s * 0.1 * thin, -0.02, 0);
    mesh(CAP(0.082 * thin, legLen * 0.8), legM, th, 0, -legLen / 2, 0);
    const kn = joint(th, 0, -legLen, 0);
    mesh(new THREE.SphereGeometry(0.066 * thin, 10, 8), legM, kn, 0, 0, 0); { const sh2 = mesh(CAP(0.058 * thin, legLen * 0.8), legM, kn, 0, -legLen / 2, -0.005); sh2.scale.set(1, 1, 1.1); }
    const ft = joint(kn, 0, -legLen, 0);
    mesh(new THREE.SphereGeometry(0.06, 10, 8), type === 'waerter' ? M.shoe : skin, ft, 0, -0.025, 0.06, 0.8, 0.55, 2.1);
    return { th, kn, ft, s };
  });
  // Taschenlampe des Wärters
  let lampPivot = null;
  if (type === 'waerter') { lampPivot = joint(arms[1].hand, 0, -0.08, 0.04); mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 10), M.lamp, lampPivot, 0, 0, 0.05).rotation.x = Math.PI / 2; mesh(new THREE.CircleGeometry(0.026, 12), M.lens, lampPivot, 0, 0, 0.152); }

  const st = { phase: rnd() * TAU, speed: 0, anim: 'walk', look: null, twitch: 0, tw: new THREE.Vector3(), lunge: 0, limp: type === 'insasse' ? 0.25 + rnd() * 0.3 : 0, search: 0, t: rnd() * 10, sleep: 0, glow: 0 };
  const lean = type === 'blind' ? 0.45 : type === 'lang' ? 0.12 : type === 'insasse' ? 0.18 : 0.04;
  const tmp = new THREE.Vector3();
  function update(dt) {
    st.t += dt;
    const sp = st.speed, run = sp > 2.2, k = Math.min(1, sp / 1.4);
    st.phase += dt * (run ? sp * 2.4 : sp * 3.6) / S;
    const ph = st.phase, sw = run ? 0.85 : 0.42 * k;
    if (st.sleep > 0) { // liegt auf der Pritsche
      root.rotation.x = 0; hips.rotation.set(-Math.PI / 2, 0, 0); hips.position.y = 0.6; spine.rotation.set(0, 0, 0); chest.rotation.set(0, 0, 0); neck.rotation.set(0.2, 0, 0); head.rotation.set(0, Math.sin(st.t * 0.4) * 0.1, 0.3);
      for (const a of arms) { a.sh.rotation.set(0.2, 0, a.s * 0.2); a.el.rotation.set(-0.3, 0, 0); }
      for (const l of legs) { l.th.rotation.set(0.05, 0, 0); l.kn.rotation.set(0.1, 0, 0); l.ft.rotation.set(0, 0, 0); }
      chest.scale.y = 1 + Math.sin(st.t * 1.3) * 0.02; return;
    }
    hips.position.y = hipH - (run ? 0.06 : 0.02) + Math.abs(Math.sin(ph)) * (run ? 0.07 : 0.03) * k - (Math.sin(ph) > 0 ? st.limp * 0.04 * k : 0);
    hips.rotation.set(0, Math.sin(ph) * 0.12 * k, Math.sin(ph) * 0.04 * k + st.limp * 0.05);
    const leanNow = lean + (run ? 0.25 : 0) + st.lunge * 0.35;
    spine.rotation.set(leanNow * 0.5, -Math.sin(ph) * 0.1 * k, 0);
    chest.rotation.set(leanNow * 0.5, -Math.sin(ph) * 0.12 * k, Math.sin(st.t * 0.7) * 0.03);
    // Kopf: zielt auf das Ziel, zuckt, sucht
    st.twitch -= dt; if (st.twitch <= 0 && type === 'insasse') { st.twitch = 0.6 + rnd() * 3; st.tw.set((rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.8); }
    let hy = 0, hx = -leanNow * 0.8;
    if (st.look) { head.parent.updateMatrixWorld(); tmp.copy(st.look); neck.worldToLocal(tmp); hy = Math.atan2(tmp.x, tmp.z); hx += -Math.atan2(tmp.y - 0.1, Math.hypot(tmp.x, tmp.z)) * 0.8; hy = THREE.MathUtils.clamp(hy, -1.1, 1.1); }
    if (st.anim === 'search') { hy += Math.sin(st.t * 1.6) * 0.8; hx += Math.sin(st.t * 0.9) * 0.2; }
    if (type === 'blind') hy += Math.sin(st.t * 2.3) * 0.25;
    head.rotation.x += (hx + st.tw.x * 0.3 - head.rotation.x) * Math.min(1, dt * 8);
    head.rotation.y += (hy + st.tw.y * 0.3 - head.rotation.y) * Math.min(1, dt * 6);
    head.rotation.z += (st.tw.z * 0.4 + (type === 'insasse' ? 0.15 : 0) - head.rotation.z) * Math.min(1, dt * 10);
    st.tw.multiplyScalar(Math.max(0, 1 - dt * 3));
    // Arme
    for (const a of arms) {
      const swing = Math.sin(ph + (a.s > 0 ? 0 : Math.PI)) * sw;
      let rx = -swing * 0.9, rz = a.s * (0.12 + (run ? 0.15 : 0)), erx = -(run ? 1.3 : 0.25 + k * 0.2);
      if (type === 'blind') { rx = -1.1 + Math.sin(st.t * 1.7 + a.s) * 0.2; erx = -0.25; } // tastet nach vorn
      if (type === 'lang') { rx = -swing * 0.5; erx = -0.15; rz = a.s * 0.06; }
      if (type === 'waerter' && a.s > 0) { rx = -1.15 + Math.sin(ph) * 0.05; erx = -0.2; rz = 0.05; }
      if (st.lunge > 0) { rx = -1.5 * st.lunge + rx * (1 - st.lunge); erx = -0.1; rz = a.s * 0.3; }
      a.sh.rotation.x += (rx - a.sh.rotation.x) * Math.min(1, dt * 10); a.sh.rotation.z = rz; a.el.rotation.x += (erx - a.el.rotation.x) * Math.min(1, dt * 10);
      a.hand.rotation.z = Math.sin(st.t * 9 + a.s) * 0.06 * (type === 'insasse' ? 1 : 0);
    }
    if (lampPivot) lampPivot.rotation.set(0.95 + hx * 0.4, 0, 0);
    // Beine
    for (const l of legs) {
      const p = ph + (l.s > 0 ? 0 : Math.PI), s = Math.sin(p), c = Math.cos(p);
      const lim = l.s > 0 ? 1 - st.limp : 1;
      l.th.rotation.x = -s * (run ? 0.75 : 0.45) * k * lim - (run ? 0.15 : 0) + leanNow * 0.1;
      l.kn.rotation.x = Math.max(0, c) * (run ? 1.3 : 0.7) * k * lim + 0.06;
      l.ft.rotation.x = -l.th.rotation.x - l.kn.rotation.x * 0.6 + 0.1;
    }
    for (const e of eyes) e.material.emissiveIntensity = st.glow;
  }
  return { root, head, hips, st, update, type, lampPivot, height: 1.75 * S, eyes, spine, chest, neck, arms, legs };
}
