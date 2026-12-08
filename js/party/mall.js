// Zweites Spielbrett der Party: das Kaufhaus Kunterbunt. Drei Etagen um ein Atrium mit Brunnen,
// Rolltreppen, gläsernem Aufzug, Regenbogen-Glaskuppel und dem Laden von Rocco, dem diebischen Waschbären.
import * as THREE from '../../lib/three.module.min.js';

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

export const MALL_NAME = 'Kaufhaus Kunterbunt';
const Y1 = 0, Y2 = 8, Y3 = 16;

function ctex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0 }, o));
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.15 }, o));
const shm = m => { m.castShadow = true; m.receiveShadow = true; return m; };
function rbox(w, h, d, r, m) {
  const s = new THREE.Shape(), x = w / 2 - r, y = d / 2 - r;
  s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, d / 2, x, d / 2); s.lineTo(-x, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -d / 2, -x, -d / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, h - r * 2), bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + r, 0); g.computeVertexNormals(); return shm(new THREE.Mesh(g, m));
}

// ---------- Wegenetz ----------
function buildGraph() {
  const nodes = [], junctions = {}, SP = 5.6;
  const add = (x, y, z, kind, type = 'blue') => { const id = nodes.length; nodes.push({ id, x, y, z, next: [], prev: [], type, kind }); return id; };
  const link = (a, b) => nodes[a].next.push(b);
  function sample(curve, closed) {
    const L = curve.getLength(), n = Math.max(2, Math.round(L / SP)), out = [];
    for (let k = 0; k < (closed ? n : n + 1); k++) out.push(curve.getPointAt(k / n));
    return out;
  }
  const loop = (pts, y, kind) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], y, p[1])), true, 'centripetal', 0.5); const ids = sample(c, true).map(p => add(p.x, y, p.z, kind)); ids.forEach((id, i) => link(id, ids[(i + 1) % ids.length])); return ids; };
  const nearest = (ids, x, z) => ids.reduce((b, id) => ((nodes[id].x - x) ** 2 + (nodes[id].z - z) ** 2 < (nodes[b].x - x) ** 2 + (nodes[b].z - z) ** 2 ? id : b), ids[0]);
  const chain = (from, to, pts, kind, types = []) => {
    const a = nodes[from], b = to == null ? null : nodes[to];
    const all = [new THREE.Vector3(a.x, a.y, a.z), ...pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))]; if (b) all.push(new THREE.Vector3(b.x, b.y, b.z));
    const c = new THREE.CatmullRomCurve3(all, false, 'centripetal', 0.5), L = c.getLength(), n = Math.max(2, Math.round(L / SP));
    const ids = []; for (let k = 1; k < (b ? n : n + 1); k++) { const p = c.getPointAt(k / n); ids.push(add(p.x, p.y, p.z, kind, types[Math.floor((k - 1) * types.length / Math.max(1, n - 1))] || 'blue')); }
    const seq = [from, ...ids, ...(b ? [to] : [])]; for (let i = 0; i < seq.length - 1; i++) link(seq[i], seq[i + 1]);
    return ids;
  };
  const line = (x0, y0, z0, x1, y1, z1, n) => { const o = []; for (let i = 1; i <= n; i++) { const t = i / (n + 1); o.push([lerp(x0, x1, t), lerp(y0, y1, t), lerp(z0, z1, t)]); } return o; };

  // Erdgeschoss: Ring um den Brunnen
  const f1 = loop([[0, 13], [16, 16], [21, 28], [16, 40], [0, 43], [-16, 40], [-21, 28], [-16, 16]], Y1, 'f1');
  // 2. Etage: Rundgang um das Atrium
  const f2 = loop([[-34, 4], [-34, -12], [-34, -26], [-17, -27], [0, -27], [17, -27], [34, -26], [34, -12], [34, 4], [17, 5], [0, 5], [-17, 5]], Y2, 'f2');
  // 3. Etage: U-förmiger Weg außen herum (Einstieg links, Ausstieg rechts)
  const w3 = add(-54, Y3, -6, 'f3');
  const f3 = [w3, ...chain(w3, null, [[-54, Y3, -26], [-54, Y3, -44], [-30, Y3, -46], [0, Y3, -46], [30, Y3, -46], [54, Y3, -44], [54, Y3, -26], [54, Y3, -6]], 'f3')];
  const f3end = f3[f3.length - 1];
  // Rolltreppen: Fahrt ohne Felder (rideTo), jeweils mit Einstiegs- und Ausstiegsfeld
  const rides = [];
  const ride = (B, T, path, up) => { link(B, T); nodes[B].rideTo = T; nodes[B].ridePath = path; rides.push({ B, T, path, up }); };
  const f1sw = nearest(f1, -16, 40), f1se = nearest(f1, 16, 40), f2sw = nearest(f2, -34, 4), f2se = nearest(f2, 34, 4), f2nw = nearest(f2, -34, -26), f2ne = nearest(f2, 34, -26), f2n = nearest(f2, 0, -27);
  // E1 hoch: Erdgeschoss links -> 2. Etage
  const b1 = chain(f1sw, null, [[-30, Y1, 47], [-40, Y1, 49]], 'f1', ['blue', 'event']); const B1 = b1[b1.length - 1];
  const T1 = add(-40, Y2, 11, 'f2'); ride(B1, T1, [[-40, Y1, 49], [-40, Y1, 44], [-40, Y2, 20], [-40, Y2, 11]], true);
  chain(T1, f2sw, [], 'f2'); junctions[f1sw] = ['Weiter im Erdgeschoss', 'Rolltreppe nach oben'];
  // E2 runter: 2. Etage rechts -> Erdgeschoss
  const T2 = add(40, Y2, 11, 'f2'); chain(f2se, T2, [], 'f2'); junctions[f2se] = ['Weiter auf der 2. Etage', 'Rolltreppe nach unten'];
  const B2 = add(40, Y1, 49, 'f1'); ride(T2, B2, [[40, Y2, 11], [40, Y2, 20], [40, Y1, 44], [40, Y1, 49]], false);
  chain(B2, f1se, [[30, Y1, 47]], 'f1', ['lucky', 'blue']);
  // E3 hoch: 2. Etage links hinten -> 3. Etage
  const B3 = add(-41, Y2, -33.5, 'f2'); chain(f2nw, B3, [], 'f2'); junctions[f2nw] = ['Weiter auf der 2. Etage', 'Rolltreppe zur 3. Etage'];
  const T3 = add(-41, Y3, -5, 'f3'); ride(B3, T3, [[-41, Y2, -33.5], [-41, Y2, -29], [-41, Y3, -10], [-41, Y3, -5]], true);
  chain(T3, w3, [], 'f3');
  // E4 runter: 3. Etage rechts -> 2. Etage
  const T4 = add(41, Y3, -5, 'f3'); chain(f3end, T4, [], 'f3');
  const B4 = add(41, Y2, -33.5, 'f2'); ride(T4, B4, [[41, Y3, -5], [41, Y3, -10], [41, Y2, -29], [41, Y2, -33.5]], false);
  chain(B4, f2ne, [], 'f2');
  const f1w = nearest(f1, -21, 28), f1e = nearest(f1, 21, 28);
  // Brücke quer über den Brunnen
  const f1s = nearest(f1, 0, 43), bw = nearest(f1, -16, 40);
  const br = chain(f1w, f1e, line(-14, 0.8, 28, 14, 0.8, 28, 4), 'bridge', ['lucky', 'blue', 'duel', 'blue']); junctions[f1w] = ['Weiter im Erdgeschoss', 'Über den Brunnen'];
  void f1s; void bw;
  // Glasaufzug: vom Erdgeschoss direkt in die 3. Etage (Weg vom Brunnen nach hinten unter der 2. Etage durch)
  const f3n = nearest(f3, 0, -46), f1n = nearest(f1, 0, 13); void f2n;
  const lw = chain(f1n, null, [[0, Y1, 5], [0, Y1, -3]], 'f1', ['event', 'lucky']);
  const L0 = lw[lw.length - 1];
  link(L0, f3n); nodes[L0].liftTo = f3n; junctions[f1n] = ['Weiter im Erdgeschoss', 'Glasaufzug nach ganz oben'];
  nodes.forEach(n => n.next.forEach(j => nodes[j].prev.push(n.id)));

  // Feldtypen
  const t1 = ['blue', 'blue', 'red', 'event', 'blue', 'lucky', 'blue', 'red', 'blue', 'shop', 'blue', 'event', 'blue', 'duel', 'blue', 'red', 'blue', 'bad', 'blue', 'event', 'blue'];
  f1.forEach((id, k) => nodes[id].type = t1[k % t1.length]);
  const t2 = ['blue', 'event', 'blue', 'red', 'blue', 'lucky', 'blue', 'blue', 'red', 'duel', 'blue', 'event', 'blue', 'bad', 'blue', 'blue', 'red', 'event'];
  f2.forEach((id, k) => nodes[id].type = t2[(k * 5) % t2.length]);
  const t3 = ['blue', 'red', 'blue', 'event', 'blue', 'lucky', 'red', 'blue', 'event', 'blue', 'bad', 'blue', 'duel', 'blue', 'red', 'event', 'blue', 'lucky'];
  f3.forEach((id, k) => nodes[id].type = t3[(k * 7) % t3.length]);
  nodes[f1s].type = 'start';
  nodes[nearest(f2, 17, -27)].type = 'shop'; nodes[nearest(f3, 54, -20)].type = 'shop';
  // Diebesfeld bei Roccos Laden (3. Etage oben links)
  const thief = nearest(f3, -40, -46); nodes[thief].type = 'thief';
  const thief2 = nearest(f1, 16, 40); nodes[thief2].type = 'thief';
  Object.keys(junctions).forEach(id => { if (nodes[id].type !== 'start') nodes[id].type = 'blue'; });
  nodes.forEach(n => { if (n.next.length > 1 && n.type !== 'start') n.type = 'blue'; });
  // Start ist Knoten 0 für das Spiel: tauschen, damit nodes[0] der Startplatz ist
  const startId = f1s;
  // Stern-Plätze
  const tro = [nearest(f1, 0, 13), nearest(f1, -16, 40), nearest(f2, -34, -20), nearest(f2, 26, 5), nearest(f2, 26, -27), nearest(f3, -54, 0), nearest(f3, 10, -46), nearest(f3, 54, 4), br[2]];
  tro.forEach(i => { if (nodes[i].next.length === 1 && nodes[i].type !== 'thief') { nodes[i].type = 'blue'; nodes[i].trophySpot = true; } });
  return { nodes, junctions, startId, trophySpots: tro.filter(i => nodes[i].trophySpot), f1, f2, f3, rides, bridge: br, thief };
}

// Startknoten an Position 0 bringen (das Spiel beginnt auf nodes[0])
function reindex(G) {
  const s = G.startId; if (s === 0) return G;
  const map = id => id === s ? 0 : id === 0 ? s : id;
  const nodes = G.nodes; [nodes[0], nodes[s]] = [nodes[s], nodes[0]];
  nodes.forEach((n, i) => { n.id = i; n.next = n.next.map(map); n.prev = n.prev.map(map); if (n.liftTo != null) n.liftTo = map(n.liftTo); });
  const J = {}; Object.keys(G.junctions).forEach(k => J[map(+k)] = G.junctions[k]); G.junctions = J;
  G.trophySpots = G.trophySpots.map(map); G.thief = map(G.thief); G.f1 = G.f1.map(map); G.f2 = G.f2.map(map); G.f3 = G.f3.map(map); G.rides.forEach(r => { r.B = map(r.B); r.T = map(r.T); }); nodes.forEach(n => { if (n.rideTo != null) n.rideTo = map(n.rideTo); }); G.bridge = G.bridge.map(map);
  return G;
}

// ---------- Aufbau ----------
export function buildMall(scene, H) {
  const { SPACE, iconTex } = H;
  const W = { anim: [] };
  const Gr = reindex(buildGraph()), nodes = Gr.nodes;

  // Himmel hinter der Glaskuppel
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vp; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * nz(p); p = p * 2.03 + 17.; a *= .5; } return v; }
      void main(){ vec3 d = normalize(vp); float h = clamp(d.y, 0., 1.); vec3 c = mix(vec3(.86, .95, 1.), vec3(.38, .68, .98), pow(h, .6));
        if (d.y > .02) { vec2 uv = d.xz / (d.y + .15) * 1.5; float cl = smoothstep(.5, .8, fbm(uv)); c = mix(c, vec3(1.04), cl * .85); }
        gl_FragColor = vec4(c, 1.); }` }));
  scene.add(sky);
  scene.fog = new THREE.Fog('#e9dcff', 320, 900);
  // Licht: Sonne durch die Kuppel, warmes Raumlicht
  scene.add(new THREE.HemisphereLight('#fff4fa', '#a88ac8', 0.45)); scene.environmentIntensity = 0.35;
  const dl = new THREE.DirectionalLight('#fff0d8', 2.0); dl.position.set(-60, 140, 40); dl.castShadow = true; dl.shadow.mapSize.set(4096, 4096);
  Object.assign(dl.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 10, far: 360 }); dl.shadow.bias = -0.0004; dl.shadow.normalBias = 0.04; dl.shadow.radius = 3; scene.add(dl);
  const fill = new THREE.DirectionalLight('#ffd9f0', 0.7); fill.position.set(60, 40, 80); scene.add(fill);
  // Umgebung für Spiegelungen
  try { const pm = new THREE.PMREMGenerator(H.renderer), es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8), new THREE.MeshBasicMaterial({ color: '#f6eaff', side: THREE.BackSide }))); const lp = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); lp.position.set(0, 9, 0); lp.lookAt(0, 0, 0); es.add(lp); scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose(); } catch (e) {}

  // Böden
  const tile = ctex(256, 256, (c, w, h) => { const cols = ['#f4aebd', '#fbd0da']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = cols[(x + y) % 2]; c.fillRect(x * 64, y * 64, 64, 64); } c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, true);
  tile.repeat.set(28, 28);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(170, 170), new THREE.MeshPhysicalMaterial({ map: tile, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, 0); ground.receiveShadow = true; scene.add(ground);
  // Etagen als Galerie-Ringe (Rechteck mit Loch) mit gestreifter Stirnseite
  const fascia = ctex(64, 256, (c, w, h) => { const cols = ['#ffffff', '#c9a0e8', '#ffffff', '#f6c1d8', '#ffffff', '#b58be0']; cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * h / cols.length, w, h / cols.length + 1); }); }, true);
  const ringSlab = (outer, inner, y, th, topCol) => {
    const s = new THREE.Shape(); s.moveTo(outer[0], outer[1]); s.lineTo(outer[2], outer[1]); s.lineTo(outer[2], outer[3]); s.lineTo(outer[0], outer[3]); s.closePath();
    const hole = new THREE.Path(); const r = 6; const [a, b, c, d] = inner; hole.moveTo(a + r, b); hole.lineTo(c - r, b); hole.quadraticCurveTo(c, b, c, b + r); hole.lineTo(c, d - r); hole.quadraticCurveTo(c, d, c - r, d); hole.lineTo(a + r, d); hole.quadraticCurveTo(a, d, a, d - r); hole.lineTo(a, b + r); hole.quadraticCurveTo(a, b, a + r, b); s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 10 }); g.rotateX(Math.PI / 2); g.translate(0, y, 0);
    const top = new THREE.MeshPhysicalMaterial({ color: topCol, roughness: 0.3, clearcoat: 0.5 });
    const side = new THREE.MeshStandardMaterial({ map: fascia, roughness: 0.5 });
    // Extrude: Gruppe 0 = Deckflächen, Gruppe 1 = Seiten
    const m = new THREE.Mesh(g, [top, side]); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    // UVs der Seiten so, dass die Streifen waagrecht laufen
    const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) { const yy = pos.getY(i); uv.setY(i, (y - yy) / th); } uv.needsUpdate = true;
    return m;
  };
  // 2. Etage: Ring, der den Weg trägt (innen offen über dem Erdgeschoss)
  ringSlab([-62, -36, 62, 12], [-27, -20, 27, -2], Y2 - 0.02, 1.6, '#cdb6ef');
  // 3. Etage: breites U (unten offen)
  { const s = new THREE.Shape(); s.moveTo(-64, -56); s.lineTo(64, -56); s.lineTo(64, 20); s.lineTo(46, 20); s.lineTo(46, -38); s.lineTo(-46, -38); s.lineTo(-46, 20); s.lineTo(-64, 20); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, Y3 - 0.02, 0);
    const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, (Y3 - 0.02 - pos.getY(i)) / 1.6); uv.needsUpdate = true;
    const m = new THREE.Mesh(g, [new THREE.MeshPhysicalMaterial({ color: '#f7e2a8', roughness: 0.3, clearcoat: 0.5 }), new THREE.MeshStandardMaterial({ map: fascia })]); m.castShadow = m.receiveShadow = true; scene.add(m); }
  // Stützpfeiler
  for (const [x, z] of [[-44, 12], [44, 12], [-44, -36], [44, -36], [-28, 12], [28, 12], [-64, 20], [64, 20], [-46, 20], [46, 20]]) { const p = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, x * x > 2000 ? Y3 : Y2, 20), phys('#ffffff'))); p.position.set(x, (x * x > 2000 ? Y3 : Y2) / 2 - 0.3, z); scene.add(p); }

  // Glasgeländer an den Galerien
  const glass = new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22, clearcoat: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const railM = phys('#f3d36b', { metalness: 0.8, roughness: 0.25 });
  const railRun = (pts, y) => { for (let i = 0; i < pts.length - 1; i++) { const a = new THREE.Vector3(pts[i][0], y, pts[i][1]), b = new THREE.Vector3(pts[i + 1][0], y, pts[i + 1][1]), d = a.distanceTo(b), mid = a.clone().lerp(b, 0.5);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(d, 1.3), glass); g.position.set(mid.x, y + 0.75, mid.z); g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); g.renderOrder = 2; scene.add(g);
    const r = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, d, 8), railM)); r.position.set(mid.x, y + 1.45, mid.z); r.rotation.z = Math.PI / 2; r.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); scene.add(r);
    for (let k = 0; k <= Math.floor(d / 4); k++) { const pp = a.clone().lerp(b, k / Math.max(1, Math.floor(d / 4))); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.45, 6), railM); post.position.set(pp.x, y + 0.72, pp.z); scene.add(post); } } };
  railRun([[-27, -14], [-27, -20], [27, -20], [27, -2], [-27, -2], [-27, -6]], Y2 + 0.05);
  railRun([[-46, 14], [-46, -2.5]], Y3 + 0.05); railRun([[-46, -8.5], [-46, -38], [-2.6, -38]], Y3 + 0.05); railRun([[2.6, -38], [46, -38], [46, -8.5]], Y3 + 0.05); railRun([[46, -2.5], [46, 14]], Y3 + 0.05);

  // Wege als farbige Bänder auf dem Boden
  const pathMat = { f1: phys('#ffffff', { roughness: 0.4 }), f2: phys('#ffffff', { roughness: 0.4 }), f3: phys('#ffffff', { roughness: 0.4 }), bridge: phys('#ffffff'), esc: phys('#ffffff') };
  const pathCol = { f1: '#ffc6d3', f2: '#e6d6ff', f3: '#ffe9a8', bridge: '#ffd6a8', esc: '#ffffff' };
  Object.keys(pathMat).forEach(k => pathMat[k].color.set(pathCol[k]));
  nodes.forEach(n => n.next.forEach(j => {
    const m = nodes[j]; if (n.liftTo === j || n.rideTo === j) return;
    if (n.kind === 'esc' || m.kind === 'esc') return;
    const a = new THREE.Vector3(n.x, n.y + 0.03, n.z), b = new THREE.Vector3(m.x, m.y + 0.03, m.z), d = a.distanceTo(b);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, d + 3.6), pathMat[n.kind] || pathMat.f1); seg.position.copy(a).lerp(b, 0.5); seg.lookAt(b); seg.receiveShadow = true; scene.add(seg);
    // Pfeile auf dem Weg
    const ar = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 3), std('#ffffff', { transparent: true, opacity: 0.75 })); ar.rotation.x = Math.PI / 2; ar.position.copy(a).lerp(b, 0.5); ar.position.y += 0.1; ar.lookAt(b.x, ar.position.y, b.z); ar.rotateX(Math.PI / 2); ar.scale.set(1, 1, 0.3); scene.add(ar);
  }));
  // Brücke über den Brunnen
  { const a = nodes[Gr.bridge[0]], b = nodes[Gr.bridge[Gr.bridge.length - 1]]; const br = rbox(Math.abs(b.x - a.x) + 10, 0.6, 4.4, 0.2, phys('#ffffff')); br.position.set((a.x + b.x) / 2, 0.45, a.z); scene.add(br);
    for (const s of [-1, 1]) { const rail = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, Math.abs(b.x - a.x) + 10, 8), railM)); rail.rotation.z = Math.PI / 2; rail.position.set((a.x + b.x) / 2, 1.8, a.z + s * 2.1); scene.add(rail); } }

  // Felder: glänzende Scheiben mit Symbol
  const discTops = [];
  const discGeo = new THREE.CylinderGeometry(1.5, 1.62, 0.36, 36), topGeo = new THREE.CircleGeometry(1.36, 36), texCache = {}, rimM = phys('#ffffff', { roughness: 0.2 });
  nodes.forEach(n => {
    const g = new THREE.Group(); g.position.set(n.x, n.y + 0.08, n.z);
    const S = SPACE[n.type] || SPACE.blue;
    const body = shm(new THREE.Mesh(discGeo, phys(new THREE.Color(S.col).multiplyScalar(0.8), { clearcoat: 1, clearcoatRoughness: 0.05 }))); body.position.y = 0.14; g.add(body);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.08, 8, 36), rimM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.33; g.add(rim);
    texCache[n.type] = texCache[n.type] || iconTex(n.type);
    const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ map: texCache[n.type], roughness: 0.25, emissive: '#ffffff', emissiveMap: texCache[n.type], emissiveIntensity: 0.15 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.33; g.add(top); discTops.push([top.material, n.x * 0.05 + n.z * 0.07]);
    n.mesh = g; scene.add(g);
  });

  // Rolltreppen mit echten, laufenden Stufen
  const stepTex = ctex(128, 64, (c, w, h) => { c.fillStyle = '#9aa3ad'; c.fillRect(0, 0, w, h); c.fillStyle = '#6f7882'; for (let x = 2; x < w; x += 6) c.fillRect(x, 0, 3, h); c.fillStyle = '#ffd23d'; c.fillRect(0, h - 7, w, 7); c.fillRect(0, 0, 6, h); c.fillRect(w - 6, 0, 6, h); });
  W.esc = [];
  Gr.rides.forEach((r, k) => {
    const pts = r.path.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    // Weg von unten nach oben (für die Laufrichtung der Stufen)
    const low = pts[0].y < pts[3].y ? pts : [...pts].reverse();
    const seg = [0, 1, 2].map(i => low[i].distanceTo(low[i + 1])), L = seg[0] + seg[1] + seg[2];
    const dir = new THREE.Vector3().subVectors(low[3], low[0]).setY(0).normalize(), side = new THREE.Vector3(-dir.z, 0, dir.x);
    const at = s2 => { let u = s2; for (let i = 0; i < 3; i++) { if (u <= seg[i] || i === 2) return low[i].clone().lerp(low[i + 1], Math.min(1, u / seg[i])).add(new THREE.Vector3(0, 0.22, 0)); u -= seg[i]; } };
    const col = r.up ? '#58b8f0' : '#ff8fbf', colM = phys(col, { roughness: 0.25 });
    // Körper: Seitenwände in Farbe, Unterseite weiß, folgt dem Profil
    const N = 60, body = [], idx = [];
    const strip = (offL, yTop, yBot) => { const base = body.length / 3; for (let i = 0; i <= N; i++) { const p = at(L * i / N); const q = p.clone().addScaledVector(side, offL); body.push(q.x, q.y + yTop, q.z, q.x, q.y + yBot, q.z); } for (let i = 0; i < N; i++) { const a2 = base + i * 2; idx.push(a2, a2 + 1, a2 + 2, a2 + 1, a2 + 3, a2 + 2); } };
    strip(-2.1, 1.0, -1.1); strip(2.1, 1.0, -1.1);
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(body, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    const sideM = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }); const bm = new THREE.Mesh(bg, sideM); bm.castShadow = bm.receiveShadow = true; scene.add(bm);
    // Boden unter den Stufen und Unterseite
    const fl = [], fi = []; for (let i = 0; i <= N; i++) { const p = at(L * i / N); for (const [o, y] of [[-2.1, -0.32], [2.1, -0.32]]) { const q = p.clone().addScaledVector(side, o); fl.push(q.x, q.y + y, q.z); } } for (let i = 0; i < N; i++) { const a2 = i * 2; fi.push(a2, a2 + 2, a2 + 1, a2 + 1, a2 + 2, a2 + 3); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fl, 3)); fg.setIndex(fi); fg.computeVertexNormals(); scene.add(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: '#3a3f47', roughness: 0.6, side: THREE.DoubleSide })));
    const ul = [], ui = []; for (let i = 0; i <= N; i++) { const p = at(L * i / N); for (const o of [-2.1, 2.1]) { const q = p.clone().addScaledVector(side, o); ul.push(q.x, q.y - 1.1, q.z); } } for (let i = 0; i < N; i++) { const a2 = i * 2; ui.push(a2, a2 + 1, a2 + 2, a2 + 1, a2 + 3, a2 + 2); }
    const ug = new THREE.BufferGeometry(); ug.setAttribute('position', new THREE.Float32BufferAttribute(ul, 3)); ug.setIndex(ui); ug.computeVertexNormals(); const um = new THREE.Mesh(ug, phys('#ffffff', { side: THREE.DoubleSide })); um.receiveShadow = true; scene.add(um);
    // Glasbrüstung und Handläufe
    for (const o of [-2.1, 2.1]) {
      const gp = [], gi = []; for (let i = 0; i <= N; i++) { const p = at(L * i / N).addScaledVector(side, o); gp.push(p.x, p.y + 1.0, p.z, p.x, p.y + 2.1, p.z); } for (let i = 0; i < N; i++) { const a2 = i * 2; gi.push(a2, a2 + 1, a2 + 2, a2 + 1, a2 + 3, a2 + 2); }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setIndex(gi); gg.computeVertexNormals(); const gm = new THREE.Mesh(gg, glass); gm.renderOrder = 2; scene.add(gm);
      const hp = []; for (let i = 0; i <= 40; i++) hp.push(at(L * i / 40).addScaledVector(side, o).add(new THREE.Vector3(0, 2.2, 0)));
      const hr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 120, 0.14, 8), std('#1d1f24', { roughness: 0.5 })); hr.castShadow = true; scene.add(hr);
      for (const e of [0, L]) { const p = at(e).addScaledVector(side, o); const cap = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.2, 16), colM)); cap.position.set(p.x, p.y + 1.1, p.z); scene.add(cap); }
    }
    // Kammplatten an den Enden
    for (const e of [0.3, L - 0.3]) { const p = at(e); const cp = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 0.7), phys('#d9dde2', { metalness: 0.8, roughness: 0.3 })); cp.position.set(p.x, p.y + 0.06, p.z); cp.rotation.y = Math.atan2(dir.x, dir.z); scene.add(cp); }
    // Stufen: Tritt und Setzstufe, laufen entlang des Profils
    const SD = 0.8, n = Math.floor(L / SD), rise = 8 / (seg[1] / SD) * 0.5;
    const tread = new THREE.BoxGeometry(3.8, 0.14, SD - 0.04), riser = new THREE.BoxGeometry(3.8, 1, 0.08).translate(0, -0.5, -(SD - 0.04) / 2);
    const tM = new THREE.MeshStandardMaterial({ map: stepTex, roughness: 0.4, metalness: 0.6 }), rM = std('#59616b', { metalness: 0.5, roughness: 0.4 });
    const ti = new THREE.InstancedMesh(tread, tM, n), ri = new THREE.InstancedMesh(riser, rM, n); ti.castShadow = true; ti.receiveShadow = true; scene.add(ti); scene.add(ri);
    const o3 = new THREE.Object3D(), yaw = Math.atan2(dir.x, dir.z);
    const E = { off: 0, up: r.up, update(dt) {
      E.off = (E.off + (E.up ? 1 : -1) * dt * 1.6 + L) % L;
      for (let i = 0; i < n; i++) {
        const s2 = (i * SD + E.off) % L, p = at(s2), onIncl = s2 > seg[0] + SD * 0.5 && s2 < seg[0] + seg[1] - SD * 0.5;
        o3.position.set(p.x, p.y - 0.06, p.z); o3.rotation.set(0, yaw, 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); ti.setMatrixAt(i, o3.matrix);
        o3.scale.set(1, onIncl ? rise * 2 : 0.001, 1); o3.updateMatrix(); ri.setMatrixAt(i, o3.matrix);
      }
      ti.instanceMatrix.needsUpdate = true; ri.instanceMatrix.needsUpdate = true;
    } };
    E.update(0); W.esc.push(E); W.anim.push((t, dt) => E.update(Math.min(0.1, dt || 0.016)));
    // Pfeil-Leuchtschild am Einstieg
    const entry = r.up ? low[0] : low[3], sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshStandardMaterial({ map: ctex(256, 96, (c, w, h) => { c.fillStyle = '#1d1f24'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 20); c.fill(); c.fillStyle = col; c.font = '900 62px Nunito, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r.up ? '▲ HOCH' : '▼ RUNTER', w / 2, h / 2 + 3); }), emissive: '#ffffff', emissiveIntensity: 0.6, toneMapped: false }));
    sign.position.set(entry.x + side.x * 2.6, entry.y + 2.8, entry.z + side.z * 2.6); sign.rotation.y = r.up ? yaw + Math.PI : yaw; scene.add(sign);
  });
  // Übergangsbrücken zur 3. Etage
  for (const s3 of [-1, 1]) { const b = rbox(6, 0.5, 5, 0.15, phys('#f7e2a8')); b.position.set(s3 * 44.5, Y3 - 0.27, -5.5); scene.add(b); }

  // Brunnen im Erdgeschoss
  { const c = new THREE.Group(); c.position.set(0, 0, 28); scene.add(c);
    const ovalShape = (rx, rz) => { const s = new THREE.Shape(); s.absellipse(0, 0, rx, rz, 0, TAU); return s; };
    const rimShape = ovalShape(13, 9); { const h = new THREE.Path(); h.absellipse(0, 0, 12.1, 8.1, 0, TAU, true); rimShape.holes.push(h); }
    const rimG = new THREE.ExtrudeGeometry(rimShape, { depth: 1.2, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.3, bevelSegments: 3, curveSegments: 48 }); rimG.rotateX(-Math.PI / 2);
    const rimMesh = shm(new THREE.Mesh(rimG, phys('#ffffff', { roughness: 0.25 }))); c.add(rimMesh);
    const wn = ctex(256, 256, (cx, w, h) => { const img = cx.createImageData(w, h); for (let i = 0; i < w * h; i++) { const x = i % w, y = Math.floor(i / w), v = Math.sin(x * 0.15 + Math.sin(y * 0.1) * 2) * 0.5 + Math.sin(y * 0.18 + x * 0.04) * 0.5; img.data[i * 4] = 128 + v * 40; img.data[i * 4 + 1] = 128 + Math.cos(x * 0.12 + y * 0.07) * 40; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = 255; } cx.putImageData(img, 0, 0); }, true);
    wn.colorSpace = THREE.NoColorSpace;
    const water = new THREE.Mesh(new THREE.ShapeGeometry(ovalShape(12.3, 8.3), 48), new THREE.MeshPhysicalMaterial({ color: '#7fd6f5', roughness: 0.04, clearcoat: 1, normalMap: wn, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.9 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 1.0; c.add(water); W.anim.push(t => { wn.offset.set(t * 0.03, t * 0.02); });
    const basin = new THREE.Mesh(new THREE.ShapeGeometry(ovalShape(12.3, 8.3), 48), std('#2f9fd0')); basin.rotation.x = -Math.PI / 2; basin.position.y = 0.2; c.add(basin);
    // Skulptur: gestapelte Schalen mit Stern oben (eigener Entwurf), hinter der Brücke
    const sm = phys('#fdf6ff', { roughness: 0.2 }); const sc2 = new THREE.Group(); sc2.position.z = 4.6; sc2.scale.setScalar(0.75); c.add(sc2);
    for (const [y, r] of [[1.6, 3.2], [3.8, 2.2], [5.6, 1.3]]) { const bowl = shm(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.55, 0.6, 32), sm)); bowl.position.y = y; sc2.add(bowl); const st = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.2, 16), sm)); st.position.y = y - 1.1; sc2.add(st); }
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? 0.45 : 1.05; i ? star.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : star.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const sg = new THREE.ExtrudeGeometry(star, { depth: 0.3, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 3 }); sg.center();
    const starM = shm(new THREE.Mesh(sg, phys('#ffd23d', { metalness: 0.6, roughness: 0.2, emissive: '#ff9a00', emissiveIntensity: 0.2 }))); starM.position.y = 7.2; sc2.add(starM); W.anim.push(t => { starM.rotation.y = t * 0.8; });
    const jetM = new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    const jets = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, j = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.45, 1, 8, 1, true).translate(0, 0.5, 0), jetM); j.position.set(Math.cos(a) * 9.5, 1, Math.sin(a) * 6.2); j.phase = i; c.add(j); jets.push(j); }
    W.anim.push(t => jets.forEach(j => { j.scale.y = 1.5 + Math.max(0, Math.sin(t * 2 + j.phase * 0.8)) * 4; }));
  }

  // Glasaufzug
  { const n2 = nodes.find(n => n.liftTo != null), n3 = nodes[n2.liftTo], x = 0, z = -11;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, Y3 + 8, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#bff5d0', roughness: 0.05, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
    tube.position.set(x, (Y3 + 8) / 2, z); tube.renderOrder = 3; scene.add(tube);
    for (const y of [0.2, Y2, Y3, Y3 + 8]) { const ring = shm(new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.22, 12, 48), phys('#3fbf6a', { roughness: 0.3 }))); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); scene.add(ring); }
    for (const y of [Y1 + 0.2, Y3]) { const plat = shm(new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 1.4, 48), new THREE.MeshStandardMaterial({ map: fascia }))); plat.position.set(x, y - 0.5, z); scene.add(plat); const top = new THREE.Mesh(new THREE.CircleGeometry(6.2, 48), phys('#f1e6ff')); top.rotation.x = -Math.PI / 2; top.position.set(x, y + 0.21, z); top.receiveShadow = true; scene.add(top); }
    const cab = new THREE.Group(); scene.add(cab);
    const cabBody = shm(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 3.4, 32, 1, true), phys('#ffc93d', { metalness: 0.4, roughness: 0.3, side: THREE.DoubleSide }))); cabBody.position.y = 1.7; cab.add(cabBody);
    const cabRoof = shm(new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.3, 32), phys('#e0a21a', { metalness: 0.5 }))); cabRoof.position.y = 3.5; cab.add(cabRoof);
    const win = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 1.6, 32, 1, true, -0.7, 1.4), new THREE.MeshStandardMaterial({ color: '#7a4a12', emissive: '#ffcc66', emissiveIntensity: 0.4, side: THREE.DoubleSide })); win.position.y = 2; cab.add(win);
    cab.position.set(x, 0.3, z);
    W.lift = { x, z, cab, n2: n2.id, n3: n3.id };
    W.anim.push((t) => { if (W.lift.busy) return; const k = (Math.sin(t * 0.35) * 0.5 + 0.5); cab.position.y = 0.3 + k * Y3; });
    // Wege von den Plattformen
    for (const n of [n2, n3]) { const a = new THREE.Vector3(n.x, n.y + 0.03, n.z), b = new THREE.Vector3(x, n.y + 0.03, z), d = a.distanceTo(b); const seg = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, d), pathMat.f2); seg.position.copy(a).lerp(b, 0.5); seg.lookAt(b); scene.add(seg); }
    n2.liftCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(n2.x, n2.y, n2.z), new THREE.Vector3(x, n2.y, z + 2), new THREE.Vector3(x, n2.y + 0.2, z + 0.5), new THREE.Vector3(x, n3.y, z - 0.5), new THREE.Vector3(x, n3.y, z - 6.5), new THREE.Vector3(x, n3.y, n3.z + 6), new THREE.Vector3(n3.x, n3.y, n3.z)], false, 'catmullrom', 0.1);
    // Glasbrücke von der oberen Plattform zur 3. Etage
    { const z0 = z - 6.2, z1 = -38, len = z0 - z1, mid = (z0 + z1) / 2;
      const deck = rbox(4.4, 0.5, len, 0.15, phys('#f7e2a8')); deck.position.set(x, Y3 - 0.3, mid); scene.add(deck);
      for (const sd of [-1, 1]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.3), glass); gl.rotation.y = Math.PI / 2; gl.position.set(x + sd * 2.2, Y3 + 0.7, mid); gl.renderOrder = 2; scene.add(gl); const hr = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len, 8), railM)); hr.rotation.x = Math.PI / 2; hr.position.set(x + sd * 2.2, Y3 + 1.4, mid); scene.add(hr); } }
  }

  // Glaskuppel mit Regenbogenbögen (Gewölbe entlang z)
  { const rb = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'];
    const R = 66, zc = -18, y0 = Y3 + 10, k = 0.55;
    for (let i = 0; i < 6; i++) { const arch = shm(new THREE.Mesh(new THREE.TorusGeometry(R, 0.9, 10, 64, Math.PI), phys(rb[i], { roughness: 0.3 }))); arch.position.set(0, y0, zc + (i - 2.5) * 14); arch.scale.set(1, k, 1); scene.add(arch); }
    for (let x = -60; x <= 60; x += 10) { const yb = y0 + k * Math.sqrt(R * R - x * x); const beam = shm(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 84), phys('#ffffff'))); beam.position.set(x, yb, zc); scene.add(beam); }
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 84, 48, 1, true, Math.PI / 2, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#e6f6ff', roughness: 0.05, transparent: true, opacity: 0.1, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
    void dome;
    // Wände hinter der 3. Etage
    const wallM = std('#fff6e6', { roughness: 0.8 });
    const back = shm(new THREE.Mesh(new THREE.BoxGeometry(132, 26, 1), wallM)); back.position.set(0, Y3 + 13 - 0.5, -57); scene.add(back);
    for (const s of [-1, 1]) { const side = shm(new THREE.Mesh(new THREE.BoxGeometry(1, 26, 80), wallM)); side.position.set(s * 65, Y3 + 12.5, -17); scene.add(side); const low = shm(new THREE.Mesh(new THREE.BoxGeometry(1, Y3, 80), std('#ffe9f2'))); low.position.set(s * 65, Y3 / 2, -17); scene.add(low); }
    const backLow = shm(new THREE.Mesh(new THREE.BoxGeometry(132, Y3, 1), std('#ffe9f2'))); backLow.position.set(0, Y3 / 2, -57); scene.add(backLow);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(132.2, 1.2, 1.2), new THREE.MeshStandardMaterial({ map: fascia })); stripe.position.set(0, Y3 + 25.5, -57); scene.add(stripe);
  }

  // Läden an den Wänden
  const shops = [['Spielwaren', '#ff7a7a', '#fff1f1'], ['Eisdiele', '#7ad1ff', '#f0faff'], ['Mode', '#c08bff', '#f7f0ff'], ['Bücher', '#ffb347', '#fff6ea'], ['Café', '#7ed99a', '#effcf3'], ['Technik', '#5f8bff', '#eef3ff'], ['Blumen', '#ff8fc7', '#fff0f7'], ['Sport', '#ffd23d', '#fffbea']];
  const shopFront = (x, y, z, rotY, i) => {
    const [name, col, bg] = shops[i % shops.length];
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; scene.add(g);
    const frame = rbox(11, 7, 1.2, 0.3, phys(col, { roughness: 0.35 })); frame.position.set(0, 3.5, 0); g.add(frame);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.4), new THREE.MeshStandardMaterial({ map: ctex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg); gr.addColorStop(1, '#ffffff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { c.fillStyle = pick(['#ff8a8a', '#8ad0ff', '#ffd27a', '#b8f0a0', '#d6a8ff']); c.beginPath(); c.roundRect(14 + k * 34, 60 + (k % 2) * 10, 24, 40, 6); c.fill(); } c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(60, 0); c.lineTo(0, 90); c.fill(); }), emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.1 }));
    win.position.set(0, 2.6, 0.92); g.add(win);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.4), new THREE.MeshStandardMaterial({ map: ctex(512, 96, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 30); c.fill(); c.fillStyle = col; c.font = '900 58px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 3); }), emissive: '#ffffff', emissiveIntensity: 0.2 }));
    sign.position.set(0, 5.9, 0.94); g.add(sign); { const ph = Math.random() * 6, sm = sign.material, wm = win.material; W.anim.push(t => { sm.emissiveIntensity = 0.35 + Math.max(0, Math.sin(t * 1.4 + ph)) * 0.5; wm.emissiveIntensity = 0.3 + Math.sin(t * 0.6 + ph) * 0.08; }); }
    const awn = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 10, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ map: ctex(128, 16, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : col; c.fillRect(k * w / 8, 0, w / 8, h); } }), side: THREE.DoubleSide }));
    awn.rotation.z = Math.PI / 2; awn.position.set(0, 5.0, 1.1); awn.castShadow = true; g.add(awn);
  };
  let si = 0;
  for (let x = -50; x <= 50; x += 14) shopFront(x, Y3, -56.3, 0, si++);
  for (let z = -42; z <= 8; z += 14) { shopFront(-64.3, Y3, z, Math.PI / 2, si++); shopFront(64.3, Y3, z, -Math.PI / 2, si++); }
  for (let x = -36; x <= 36; x += 14) shopFront(x, Y2, -35.4, 0, si++);
  for (let z = -42; z <= 8; z += 14) { shopFront(-64.3, Y1, z, Math.PI / 2, si++); shopFront(64.3, Y1, z, -Math.PI / 2, si++); }

  // Palmen in Kübeln
  const palm = (x, y, z, s = 1) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
    const pot = shm(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 1.6, 24), phys('#ffffff'))); pot.position.y = 0.8; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), std('#6b4a2a')); soil.rotation.x = -Math.PI / 2; soil.position.y = 1.55; g.add(soil);
    const trunkM = std('#9a6b3c', { roughness: 0.9 }); let px = 0, py = 1.4;
    for (let i = 0; i < 8; i++) { const seg = shm(new THREE.Mesh(new THREE.CylinderGeometry(0.28 - i * 0.012, 0.36 - i * 0.012, 1.1, 10), trunkM)); seg.position.set(px, py + 0.55, 0); seg.rotation.z = -0.05 * i * 0.3; g.add(seg); py += 1.0; px += 0.06 * i; }
    const lg = new THREE.PlaneGeometry(1.3, 5.6, 1, 10); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i) + 2.8, t = yy / 5.6; p.setY(i, yy); p.setZ(i, -t * t * 2.6); p.setX(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.08))); } lg.computeVertexNormals(); }
    const leaf = new THREE.MeshStandardMaterial({ color: '#3fae4a', roughness: 0.6, side: THREE.DoubleSide }), leaf2 = new THREE.MeshStandardMaterial({ color: '#5cc957', roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) { const l = shm(new THREE.Mesh(lg, i % 2 ? leaf : leaf2)); l.position.set(px, py, 0); l.rotation.set(-1.15, i / 9 * TAU, 0, 'YXZ'); g.add(l); }
    W.anim.push(t => { g.rotation.z = Math.sin(t * 0.7 + x) * 0.012; });
  };
  for (const [x, z] of [[-24, 40], [24, 40], [-24, 14], [24, 14]]) palm(x, 0, z, 1.05);
  for (const [x, z] of [[-57, -30], [57, -30], [-57, 6], [57, 6]]) palm(x, Y2, z, 0.8);
  for (const [x, z] of [[-58, -50], [58, -50], [-58, 14], [58, 14], [-20, -52], [20, -52]]) palm(x, Y3, z, 0.8);

  // Sitzpolster, Pflanzen, Automaten, Laternen
  const pouf = std('#d9b8ff', { roughness: 0.9 }), pouf2 = std('#ffb8d9', { roughness: 0.9 });
  for (const [x, y, z] of [[-30, 0, 46], [30, 0, 46], [-50, 0, 30], [50, 0, 30], [-40, Y2, -6], [40, Y2, -6], [-58, Y3, -30], [58, Y3, -30], [-8, Y3, -52], [8, Y3, -52]]) { const p = shm(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 1.0, 24), Math.random() < 0.5 ? pouf : pouf2)); p.position.set(x, y + 0.5, z); scene.add(p); const tp = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 8, 0, TAU, 0, Math.PI / 2), p.material); tp.scale.y = 0.25; tp.position.set(x, y + 1, z); scene.add(tp); }
  const vend = (x, y, z, ry, col) => { const v = rbox(2.4, 4.2, 1.6, 0.2, phys(col)); v.position.set(x, y + 2.1, z); v.rotation.y = ry; scene.add(v); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), new THREE.MeshStandardMaterial({ color: '#dff4ff', emissive: '#bfe8ff', emissiveIntensity: 0.6 })); f.position.set(x + Math.sin(ry) * 0.82, y + 2.5, z + Math.cos(ry) * 0.82); f.rotation.y = ry; scene.add(f); };
  vend(-52, 0, 48, 0, '#7ad1ff'); vend(-48, 0, 48, 0, '#ff8fbf'); vend(52, Y3, -6, -Math.PI / 2, '#7ed99a'); vend(-52, Y3, -6, Math.PI / 2, '#ffd23d');
  const bushM = std('#4caf50', { roughness: 0.8 });
  for (const [x, y, z] of [[-10, 0, 50], [10, 0, 50], [-36, 0, 18], [36, 0, 18], [-30, Y2, -30], [30, Y2, -30], [-50, Y3, -52], [50, Y3, -52]]) { const box = rbox(5, 1.2, 1.8, 0.2, phys('#ffffff')); box.position.set(x, y + 0.6, z); scene.add(box); for (let k = 0; k < 4; k++) { const b = shm(new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), bushM)); b.position.set(x - 1.8 + k * 1.2, y + 1.5, z); scene.add(b); } }

  // Banner, Wimpelketten und Ballons unter der Kuppel
  const bnTex = ctex(256, 512, (c, w, h) => { c.fillStyle = '#9fd8f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#9fd8f0'; c.fillRect(22, 22, w - 44, h - 44);
    const rb = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc']; rb.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, 250, 90 - i * 12, Math.PI, 0); c.stroke(); });
    c.fillStyle = '#ffffff'; c.font = '900 34px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('KAUFHAUS', w / 2, 320); c.fillText('KUNTERBUNT', w / 2, 360);
    for (let i = 0; i < 3; i++) { c.fillStyle = '#ffd23d'; c.beginPath(); const cx = w / 2 + (i - 1) * 50, cy = 430; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2, r = k % 2 ? 7 : 16; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.fill(); } });
  const bigBanner = new THREE.Mesh(new THREE.PlaneGeometry(10, 20), new THREE.MeshStandardMaterial({ map: bnTex, side: THREE.DoubleSide })); bigBanner.position.set(0, Y3 + 35, -30); scene.add(bigBanner);
  for (const x of [-30, -16, 16, 30]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 14), new THREE.MeshStandardMaterial({ map: ctex(128, 300, (c, w, h) => { c.fillStyle = '#9fd8f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, h); c.lineTo(w / 2, h - 30); c.lineTo(w, h); c.fill(); c.fillStyle = '#ffd23d'; c.font = '900 60px Nunito'; c.textAlign = 'center'; c.fillText('★', w / 2, h * 0.55); }), side: THREE.DoubleSide })); b.position.set(x, Y3 + 26, -28); scene.add(b); W.anim.push(t => { b.rotation.y = Math.sin(t * 0.8 + x) * 0.08; }); }
  const flagCols = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc', '#ff8fc7'];
  for (let line = 0; line < 4; line++) { const z = -48 + line * 18, flags = new THREE.Group(); scene.add(flags);
    for (let i = 0; i <= 30; i++) { const x = -60 + i * 4, sag = Math.sin(i / 30 * Math.PI) * 6, y = Y3 + 30 - sag; const f = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2, 3), std(flagCols[(i + line) % flagCols.length], { side: THREE.DoubleSide })); f.rotation.x = Math.PI; f.scale.z = 0.15; f.position.set(x, y - 1, z); flags.add(f); } }
  const balloonM = flagCols.map(c => phys(c, { roughness: 0.15, clearcoat: 1 }));
  for (let i = 0; i < 18; i++) { const x = rnd(-50, 50), z = rnd(-48, 10), y = rnd(Y3 + 14, Y3 + 26); const b = shm(new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 18), balloonM[i % balloonM.length])); b.scale.y = 1.15; b.position.set(x, y, z); scene.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 6), std('#ffffff')); s.position.set(x, y - 4.2, z); scene.add(s); W.anim.push(t => { b.position.y = y + Math.sin(t + i) * 0.4; }); }
  // Geschenk-Deko statt Blöcken
  for (const [x, z, col] of [[-18, -10, '#ff6b6b'], [18, -10, '#4dabf7']]) { const gb = rbox(3, 3, 3, 0.2, phys(col)); gb.position.set(x, Y3 + 20, z); scene.add(gb); const rib = rbox(3.1, 3.1, 0.6, 0.1, phys('#ffe066')); rib.position.copy(gb.position); scene.add(rib); W.anim.push(t => { gb.rotation.y = rib.rotation.y = t * 0.4; gb.position.y = rib.position.y = Y3 + 20 + Math.sin(t * 0.9) * 0.6; }); }

  // Roccos Laden: Waschbär-Dieb mit Maske und Sack
  const rocco = new THREE.Group(); { const n = nodes[Gr.thief]; rocco.position.set(n.x - 1, n.y, n.z - 6.5); scene.add(rocco);
    const stall = rbox(9, 4, 3.6, 0.3, phys('#5b3a8a')); stall.position.set(0, 2, -2.2); rocco.add(stall);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 10, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ map: ctex(128, 16, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#1d1f24' : '#ffd23d'; c.fillRect(k * w / 8, 0, w / 8, h); } }), side: THREE.DoubleSide })); roof.rotation.z = Math.PI / 2; roof.position.set(0, 5.6, -1.2); rocco.add(roof);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshStandardMaterial({ map: ctex(512, 100, (c, w, h) => { c.fillStyle = '#1d1f24'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 24); c.fill(); c.fillStyle = '#ffd23d'; c.font = '900 56px Nunito, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Roccos Fundgrube', w / 2, h / 2 + 3); }), emissive: '#ffffff', emissiveIntensity: 0.2 })); sign.position.set(0, 7.2, -0.6); rocco.add(sign);
    const fur = new THREE.MeshPhysicalMaterial({ color: '#8f8a92', roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color('#ffffff') }), light = new THREE.MeshPhysicalMaterial({ color: '#e8e4ea', roughness: 0.6, sheen: 0.5 }), dark = std('#2a2630');
    const body = new THREE.Group(); body.position.set(0, 0, 0.6); rocco.add(body); W.rocco = body;
    const torso = shm(new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 24), fur)); torso.scale.set(1, 1.15, 0.9); torso.position.y = 1.5; body.add(torso);
    const bel = shm(new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), light)); bel.scale.set(1, 1.1, 0.6); bel.position.set(0, 1.4, 0.5); body.add(bel);
    const head = new THREE.Group(); head.position.y = 3.1; body.add(head);
    const sk = shm(new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 24), fur)); sk.scale.set(1.15, 0.95, 1); head.add(sk);
    const mask = shm(new THREE.Mesh(new THREE.SphereGeometry(1.01, 32, 12, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.38, Math.PI * 0.2), dark)); mask.scale.set(1.16, 0.96, 1.01); mask.rotation.y = 0; head.add(mask);
    const muz = shm(new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), light)); muz.scale.set(1.1, 0.75, 1); muz.position.set(0, -0.3, 0.8); head.add(muz);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), phys('#1d1410', { clearcoat: 1 })); nose.position.set(0, -0.15, 1.3); head.add(nose);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), phys('#ffffff', { clearcoat: 1 })); eye.position.set(s * 0.38, 0.1, 0.92); head.add(eye);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), phys('#1d1410', { clearcoat: 1 })); pu.position.set(s * 0.38, 0.1, 1.07); head.add(pu);
      const ear = shm(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 16), fur)); ear.position.set(s * 0.7, 0.85, -0.1); ear.rotation.z = -s * 0.4; head.add(ear);
      const arm = shm(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 6, 12), fur)); arm.position.set(s * 1.05, 1.9, 0.3); arm.rotation.set(-0.6, 0, s * 0.5); body.add(arm);
      const leg = shm(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.4, 6, 12), dark)); leg.position.set(s * 0.5, 0.35, 0); body.add(leg);
    }
    const tail = new THREE.Group(); tail.position.set(0, 0.9, -0.8); body.add(tail);
    for (let i = 0; i < 6; i++) { const r = shm(new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.03, 16, 12), i % 2 ? dark : fur)); r.position.set(0, i * 0.3, -i * 0.25); tail.add(r); }
    const sack = shm(new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 16), std('#c9a26b', { roughness: 0.9 }))); sack.scale.set(1, 1.1, 1); sack.position.set(1.8, 1, 0.4); body.add(sack);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 20), phys('#ffc61a', { metalness: 0.8 })); coin.rotation.x = Math.PI / 2; coin.position.set(1.8, 2.1, 0.4); body.add(coin);
    W.anim.push((t, dt) => { const sn = body.userData.sneak || 0; if (sn > 0) { body.userData.sneak = sn - (dt || 0.016); body.rotation.y = t * 12; body.position.y = Math.abs(Math.sin(t * 10)) * 0.8; return; } body.position.y = 0; body.rotation.y = Math.sin(t * 0.8) * 0.35; head.rotation.z = Math.sin(t * 1.7) * 0.08; tail.rotation.y = Math.sin(t * 3) * 0.4; coin.rotation.z = t * 3; });
  }


  // ---------- Effekte ----------
  const soft = ctex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  // Felder leuchten in einer sanften Welle
  W.anim.push(t => discTops.forEach(([m, ph]) => { m.emissiveIntensity = 0.12 + Math.max(0, Math.sin(t * 1.6 - ph)) * 0.25; }));
  // Lichtstrahlen durch die Kuppel
  const rayTex = ctex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,248,225,.9)'); g.addColorStop(0.6, 'rgba(255,248,225,.25)'); g.addColorStop(1, 'rgba(255,248,225,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); const g2 = c.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, w, h); });
  const rays = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const g = new THREE.Group(); const x = -40 + i * 10 + rnd(-3, 3), z = rnd(-30, 30); g.position.set(x, 30, z); g.rotation.set(0.32, rnd(-0.2, 0.2), -0.42); scene.add(g);
    for (const ry of [0, Math.PI / 2]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(rnd(3, 6), 64), m); pl.rotation.y = ry; pl.position.y = -10; g.add(pl); }
    rays.push({ m, ph: Math.random() * 6 }); }
  W.anim.push(t => rays.forEach(r => { r.m.opacity = 0.04 + Math.max(0, Math.sin(t * 0.35 + r.ph)) * 0.07; }));
  // Glitzerstaub in der Luft
  { const N = 420, pos = new Float32Array(N * 3), base = [], col = new Float32Array(N * 3); const pal = [[1, 0.95, 0.8], [1, 0.8, 0.9], [0.8, 0.9, 1], [1, 1, 1]];
    for (let i = 0; i < N; i++) { const b = [rnd(-60, 60), rnd(2, 44), rnd(-54, 50), Math.random() * 6, rnd(0.2, 0.6)]; base.push(b); const c2 = pick(pal); col.set(c2, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 0.55, map: soft, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(new THREE.Points(g, m));
    W.anim.push(t => { for (let i = 0; i < N; i++) { const b = base[i]; pos[i * 3] = b[0] + Math.sin(t * b[4] + b[3]) * 2; pos[i * 3 + 1] = b[1] + ((t * b[4] * 1.5 + b[3] * 7) % 12) - 6; pos[i * 3 + 2] = b[2] + Math.cos(t * b[4] * 0.8 + b[3]) * 2; } g.attributes.position.needsUpdate = true; m.opacity = 0.65 + Math.sin(t * 2) * 0.2; }); }
  // Hängelampen über dem Erdgeschoss mit echtem Licht
  for (const [x, z, i] of [[-14, 20, 0], [14, 20, 1], [-14, 38, 2], [14, 38, 3], [0, 50, 4], [0, 10, 5]]) {
    const y = 15; const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 30), std('#e8e0f0')); cord.position.set(x, y + 15, z); scene.add(cord);
    const shade = shm(new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 12, 0, TAU, 0, Math.PI / 2), phys(['#ff8fbf', '#7ad1ff', '#ffd23d', '#b197fc', '#7ed99a', '#ffa94d'][i], { side: THREE.DoubleSide }))); shade.position.set(x, y, z); scene.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff1c8', toneMapped: false })); bulb.position.set(x, y - 0.4, z); bulb.material.color.multiplyScalar(4); scene.add(bulb);
    if (i < 4) { const pl = new THREE.PointLight('#ffc98a', 70, 30, 2); pl.position.set(x, y - 1.2, z); scene.add(pl); }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: '#ffe2b0', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.setScalar(6); gl.position.set(x, y - 0.6, z); scene.add(gl);
  }
  // Wasserspiele: Tropfen auf Bögen und Lichtnetz am Beckenboden
  { const FC = new THREE.Vector3(0, 0, 28), N = 360, pos = new Float32Array(N * 3), drops = [];
    for (let i = 0; i < N; i++) { const a = (i % 12) / 12 * TAU; drops.push({ a, t: Math.random(), sp: rnd(0.8, 1.2) }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ size: 0.35, map: soft, color: '#e8fbff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(new THREE.Points(g, m));
    W.anim.push((t, dt) => { for (let i = 0; i < N; i++) { const d = drops[i]; d.t += (dt || 0.016) * 0.55 * d.sp; if (d.t > 1) d.t -= 1; const sx = Math.cos(d.a) * 9.5, sz = Math.sin(d.a) * 6.2, ex = Math.cos(d.a) * 4.5, ez = Math.sin(d.a) * 3; const u = d.t; pos[i * 3] = FC.x + sx + (ex - sx) * u; pos[i * 3 + 1] = 1 + Math.sin(u * Math.PI) * 5.5; pos[i * 3 + 2] = FC.z + sz + (ez - sz) * u; } g.attributes.position.needsUpdate = true; });
    const caus = ctex(256, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(180,240,255,.9)'; c.lineWidth = 3; const pts = []; for (let i = 0; i < 40; i++) pts.push([Math.random() * w, Math.random() * h]); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { let d1 = 1e9, d2 = 1e9; for (const [px, py] of pts) for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const d = Math.hypot(x - px - ox, y - py - oy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } const e = d2 - d1; if (e < 3) { c.fillStyle = `rgba(190,245,255,${1 - e / 3})`; c.fillRect(x, y, 4, 4); } } }, true);
    caus.repeat.set(3, 2); const cm = new THREE.MeshBasicMaterial({ map: caus, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    const cs = new THREE.Mesh(new THREE.CircleGeometry(1, 48), cm); cs.scale.set(12.1, 8.1, 1); cs.rotation.x = -Math.PI / 2; cs.position.set(0, 0.25, 28); scene.add(cs);
    W.anim.push(t => { caus.offset.set(Math.sin(t * 0.2) * 0.3, t * 0.04); cm.opacity = 0.45 + Math.sin(t * 1.3) * 0.12; });
  }
  // Lichtsäule über dem Stern
  { const bt = ctex(32, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,230,120,0)'); g.addColorStop(0.7, 'rgba(255,230,120,.5)'); g.addColorStop(1, 'rgba(255,240,180,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 26, 24, 1, true).translate(0, 13, 0), new THREE.MeshBasicMaterial({ map: bt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.visible = false; scene.add(beam); W.beam = beam; }
  // Große Anzeigetafel an der Rückwand
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 420; const c = cv.getContext('2d'); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const draw = (G) => { const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#2a1458'); g.addColorStop(1, '#120a2a'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < cv.height; y += 6) c.fillRect(0, y, cv.width, 2);
      const rb = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc']; rb.forEach((col, i) => { c.fillStyle = col; c.fillRect(i * cv.width / 6, 0, cv.width / 6, 12); });
      c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '900 64px Nunito, Arial'; c.fillText(G ? 'Runde ' + Math.min(G.round, G.rounds) + ' von ' + G.rounds : 'Willkommen!', cv.width / 2, 110);
      if (G && G.event) { const names = { sale: 'Rabattaktion: alles zum halben Preis', starsale: 'Sternstunde: Stern für 10 Münzen', rocco: 'Rocco klaut zum Sonderpreis', happy: 'Glücksstunde: Plusfelder doppelt', rain: 'Münzregen für alle' }; c.fillStyle = '#ffd23d'; c.font = '900 54px Nunito, Arial'; c.fillText(names[G.event] || '', cv.width / 2, 210); }
      else { c.fillStyle = '#c9b6ff'; c.font = '800 46px Nunito, Arial'; c.fillText('Kaufhaus Kunterbunt', cv.width / 2, 200); }
      if (G && G.players) { const lead = [...G.players].sort((a, b) => b.trophies - a.trophies || b.coins - a.coins); c.font = '800 40px Nunito, Arial'; lead.forEach((p, i) => { c.fillStyle = p.color || '#fff'; c.fillText((i + 1) + '. ' + p.name + '  ★' + p.trophies + '  ●' + p.coins, cv.width / 2, 270 + i * 40); }); }
      tx.needsUpdate = true; };
    draw(null); W.screen = draw;
    const fr = rbox(26, 12, 1, 0.3, phys('#1d1f24')); fr.position.set(0, Y3 + 14, -56); scene.add(fr);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(24.5, 10.2), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); sc.position.set(0, Y3 + 14, -55.4); scene.add(sc); }
  // Passanten
  { const skins = ['#f6cba5', '#e0a878', '#a8704a', '#ffd9b8', '#7a4a2a'], shirts = ['#ff6b6b', '#4dabf7', '#69db7c', '#ffd23d', '#b197fc', '#ff8fc7', '#ffffff', '#ffa94d'];
    const walkers = [];
    const mk = () => { const g = new THREE.Group(); const sh = phys(pick(shirts), { roughness: 0.6 }); const body = shm(new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.6, 6, 12), sh)); body.position.y = 1.35; g.add(body);
      const head = shm(new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 14), phys(pick(skins), { roughness: 0.5 }))); head.position.y = 2.35; g.add(head);
      const hair = shm(new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 10, 0, TAU, 0, Math.PI / 2), phys(pick(['#2a1a10', '#6b3a1e', '#d9a441', '#1d1d1d', '#ff6fb5']), { roughness: 0.5 }))); hair.position.y = 2.4; hair.rotation.x = -0.2; g.add(hair);
      const legs = [-1, 1].map(s2 => { const l = shm(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 4, 8), phys('#3a3f4a'))); l.position.set(s2 * 0.2, 0.5, 0); l.geometry.translate(0, -0.3, 0); l.position.y = 0.85; g.add(l); return l; });
      if (Math.random() < 0.6) { const bag = shm(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.25), phys(pick(shirts)))); bag.position.set(0.6, 1.0, 0); g.add(bag); }
      scene.add(g); return { g, legs }; };
    const loop = (pts, y, n, speed) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], y, p[1])), true); for (let i = 0; i < n; i++) { const w = mk(); w.c = c; w.u = Math.random(); w.sp = speed * rnd(0.8, 1.2) * (Math.random() < 0.5 ? 1 : -1) / c.getLength(); walkers.push(w); } };
    loop([[-32, 22], [-30, 50], [30, 50], [32, 22], [24, 6], [-24, 6]], 0, 8, 2.2);
    loop([[-56, -50], [56, -50], [58, -20], [-58, -20]], Y3, 6, 2.0);
    loop([[-36, -33], [36, -33], [36, -30.5], [-36, -30.5]], Y2, 4, 1.8);
    W.anim.push((t, dt) => walkers.forEach((w, i) => { w.u = (w.u + w.sp * (dt || 0.016) + 1) % 1; const p = w.c.getPointAt(w.u), q = w.c.getPointAt((w.u + Math.sign(w.sp) * 0.002 + 1) % 1); w.g.position.copy(p); w.g.position.y += Math.abs(Math.sin(t * 8 + i)) * 0.08; w.g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); w.legs[0].rotation.x = Math.sin(t * 8 + i) * 0.6; w.legs[1].rotation.x = -Math.sin(t * 8 + i) * 0.6; }));
  }

  W.overCam = { pos: new THREE.Vector3(0, 92, 112), look: new THREE.Vector3(0, 6, -6) };
  return { W, board: { nodes, M: nodes.length, trophySpots: Gr.trophySpots, junctions: Gr.junctions, mall: true } };
}
