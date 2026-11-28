// "Der Härtetest": rotes Quadrat, blaue Punkte, gelbe Münzen, grüne Zonen. Zehn Level, Todeszähler, Kontrollpunkte.
(() => {
  // ---------- Level ----------
  // # Wand, . Boden, S Start, C Kontrollpunkt, E Ziel. Gegner in Kachel-Koordinaten.
  const line = (ax, ay, bx, by, s, p = 0) => ({ t: 'line', a: [ax, ay], b: [bx, by], s, p });
  const circ = (cx, cy, r, w, p = 0) => ({ t: 'circ', c: [cx, cy], r, w, p });
  const loop = (pts, s, p = 0) => ({ t: 'path', pts, s, p });
  const wrap = (y, x0, x1, s, p) => ({ t: 'wrap', y, x0, x1, s, p });
  const cross = (cx, cy, arms, n, step, w, p0 = 0) => { const o = []; for (let a = 0; a < arms; a++) for (let k = 1; k <= n; k++) o.push(circ(cx, cy, k * step, w, p0 + a * Math.PI * 2 / arms)); o.push(circ(cx, cy, 0, 0)); return o; };
  const ring = (cx, cy, r, n, w, p0 = 0) => Array.from({ length: n }, (_, i) => circ(cx, cy, r, w, p0 + i * Math.PI * 2 / n));
  const H12 = '######################';

  const LEVELS = [
    { name: 'Aufwärmen', quip: 'Das hier ist der einfache Teil.', map: [H12, H12, H12, '###SSS##########EEE###', '###SSS..........EEE###', '###SSS..........EEE###', '###SSS..........EEE###', '###SSS..........EEE###', '###SSS##########EEE###', H12, H12, H12],
      enemies: [6.5, 8.5, 10.5, 12.5, 14.5].map((x, i) => line(x, 4.5, x, 7.5, 3, i % 2 ? 0.5 : 0)), coins: [] },
    { name: 'Münzen', quip: 'Alle Münzen einsammeln. Erst dann zählt das Ziel.', map: [H12, H12, H12, '###SS............EE###', '###SS............EE###', '###SS............EE###', '###SS............EE###', '###SS............EE###', '###SS............EE###', H12, H12, H12],
      enemies: [4.5, 5.5, 6.5, 7.5].map((y, i) => line(5.5, y, 16.5, y, 4.2, i % 2 ? 0.5 : 0)), coins: [[10.5, 3.5], [10.5, 8.5]] },
    { name: 'Kreisel', quip: 'Er dreht sich. Du nicht.', map: [H12, H12, '######..........######', '######..........######', '######..........######', '###SSS..........EEE###', '###SSS..........EEE###', '######..........######', '######..........######', '######..........######', H12, H12],
      enemies: cross(11, 6, 4, 4, 1, 1.15), coins: [[6.6, 2.6], [15.4, 2.6], [6.6, 9.4], [15.4, 9.4]] },
    { name: 'Gänge', quip: 'Der grüne Streifen in der Mitte merkt sich deinen Fortschritt.', map: [H12, '#SSS..............####', '#SSS..............####', '################..####', '################..####', '####CC............####', '####CC............####', '####..################', '####..################', '####..............EEE#', '####..............EEE#', H12],
      enemies: [...[6.5, 9.5, 12.5, 15.5].map((x, i) => line(x, 1.5, x, 2.5, 2.6, i % 2 ? 0.5 : 0)), line(16.5, 3.5, 17.5, 3.5, 2, 0), line(16.5, 4.5, 17.5, 4.5, 2, 0.5),
        ...[8, 10.5, 13, 15.5].map((x, i) => line(x, 5.5, x, 6.5, 2.8, i % 2 ? 0.5 : 0)), line(4.5, 7.5, 5.5, 7.5, 2.2, 0), line(4.5, 8.5, 5.5, 8.5, 2.2, 0.5),
        ...[7.5, 10.5, 13.5, 16.5].map((x, i) => line(x, 9.5, x, 10.5, 3.2, i % 2 ? 0.5 : 0))], coins: [[17.5, 1.5], [17.5, 6.5], [4.5, 10.5]] },
    { name: 'Quadrate', quip: 'Jeder Punkt hat seinen eigenen kleinen Kreisverkehr.', map: [H12, H12, '#####............#####', '#####............#####', '#####............#####', '##SSS............EEE##', '##SSS............EEE##', '#####............#####', '#####............#####', '#####............#####', H12, H12],
      enemies: [[7, 4], [11, 4], [15, 4], [7, 8], [11, 8], [15, 8]].flatMap(([x, y], i) => { const pts = [[x - 1, y - 1], [x + 1, y - 1], [x + 1, y + 1], [x - 1, y + 1]]; if (i % 2) pts.reverse(); return [loop(pts, 3, 0), loop(pts, 3, 0.5)]; }), coins: [[7, 4], [11, 8], [15, 4]] },
    { name: 'Mühle', quip: 'Vier Flügel. Keine Pause.', map: [H12, '####..............####', '####..............####', '####..............####', '####..............####', '#SSS..............EEE#', '#SSS..............EEE#', '####..............####', '####..............####', '####..............####', '####..............####', H12],
      enemies: cross(11, 6, 4, 5, 1, 0.9), coins: [[5, 1.8], [17, 1.8], [5, 10.2], [17, 10.2]] },
    { name: 'Wirbel', quip: 'Fünf kleine Strudel in einer Reihe.', map: [H12, H12, H12, H12, '#SS................EE#', '#SS................EE#', '#SS................EE#', '#SS................EE#', H12, H12, H12, H12],
      enemies: [5, 8, 11, 14, 17].flatMap((x, i) => ring(x, 6, 1.55, 2, i % 2 ? -2.3 : 2.3, i * 0.7)), coins: [[6.5, 4.4], [12.5, 7.6], [15.5, 4.4]] },
    { name: 'Verkehr', quip: 'Bei Rot über die Straße. Bei Blau auch.', map: ['##EEEEEEEEEEEEEEEEEE##', '##..................##', '##..................##', '##..................##', '##..................##', '##CCCCCCCCCCCCCCCCCC##', '##..................##', '##..................##', '##..................##', '##..................##', '##SSSSSSSSSSSSSSSSSS##', H12],
      enemies: [[2.5, 3.0, 0], [3.5, -3.6, 1], [4.5, 2.6, 2], [6.5, -2.8, 0.5], [7.5, 3.4, 1.5], [8.5, -3.0, 2.5]].flatMap(([y, s, o]) => [0, 1, 2, 3].map(k => wrap(y, 2, 20, s, o + k * 4.5))), coins: [[4.5, 1.5], [17.5, 1.5], [11, 9.5]] },
    { name: 'Spirale', quip: 'Das Ziel liegt in der Mitte. Natürlich.', map: [H12, '#####............#####', '#####............#####', '#####............#####', '#####............#####', '##SSS.....EE.....#####', '##SSS.....EE.....#####', '#####............#####', '#####............#####', '#####............#####', '#####............#####', H12],
      enemies: [...ring(11, 6, 2.1, 3, 1.5), ...ring(11, 6, 3.3, 6, -1.0, 0.3), ...ring(11, 6, 4.5, 8, 0.75, 0.1)], coins: [[5.6, 6], [16.4, 6], [11, 1.5], [11, 10.5]] },
    { name: 'Finale', quip: 'Wenn du das hier schaffst, hast du es dir verdient.', map: [H12, '#SS...........########', '#SS...........########', '###...........########', '###...........########', '###...........########', '###...........CC######', '##############CC######', '##############.......#', '##############.......#', '##############....EEE#', H12],
      enemies: [...cross(8.5, 4, 4, 3, 1, 1.4), ...[15.5, 16.5, 17.5, 18.5, 19.5, 20.5].map((x, i) => line(x, 8.5, x, 10.5, 3, i / 6))], coins: [[3.6, 6.5], [13.4, 1.6], [13.4, 6.4], [20.5, 8.5]] },
  ];
  const W = 22, Hh = 12, PH = 0.3, ER = 0.22, SPEED = 3.3;

  function posOf(e, t) {
    if (e.t === 'line') { const L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) || 1; let u = ((t * e.s / L) / 2 + e.p) % 1; if (u < 0) u += 1; const k = u < 0.5 ? u * 2 : 2 - u * 2; return [e.a[0] + (e.b[0] - e.a[0]) * k, e.a[1] + (e.b[1] - e.a[1]) * k]; }
    if (e.t === 'circ') { const a = e.p + t * e.w; return [e.c[0] + Math.cos(a) * e.r, e.c[1] + Math.sin(a) * e.r]; }
    if (e.t === 'wrap') { const L = e.x1 - e.x0; let x = ((e.p + t * e.s) % L + L) % L; return [e.x0 + x, e.y]; }
    if (e.t === 'path') {
      if (!e.len) { e.seg = []; e.len = 0; for (let i = 0; i < e.pts.length; i++) { const a = e.pts[i], b = e.pts[(i + 1) % e.pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); e.seg.push(l); e.len += l; } }
      let d = ((t * e.s + e.p * e.len) % e.len + e.len) % e.len;
      for (let i = 0; i < e.pts.length; i++) { if (d <= e.seg[i]) { const a = e.pts[i], b = e.pts[(i + 1) % e.pts.length], k = d / e.seg[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } d -= e.seg[i]; }
      return e.pts[0];
    }
  }

  const CSS = `.hg{position:absolute;top:0;right:0;bottom:0;left:0;background:#b4b6f8;font-family:Nunito,Arial,sans-serif;overflow:hidden}
.hg canvas{position:absolute;top:0;left:0;width:100%;height:100%}
.hg-menu{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(180,182,248,.92);text-align:center}
.hg-menu h1{font-size:clamp(44px,7vw,96px);margin:0;color:#ff2a2a;font-weight:900;letter-spacing:.04em;-webkit-text-stroke:3px #111;paint-order:stroke}
.hg-menu h2{margin:6px 0 30px;color:#1a1a2e;font-weight:800;font-size:clamp(16px,1.8vw,24px)}
.hg-menu .b{min-width:320px;margin:7px;padding:14px 28px;border-radius:14px;background:#fff;border:3px solid #111;font:900 22px Nunito,Arial,sans-serif;color:#111;box-shadow:0 5px 0 #111}
.hg-menu .b.hover{background:#ffde00}
.hg-menu p{color:#2a2a4a;font-weight:700;max-width:620px;line-height:1.5}
.hg-lv{display:flex;flex-wrap:wrap;justify-content:center;max-width:640px}
.hg-lv .b{min-width:0;width:96px;padding:12px 0}
.hg-lv .b.lock{opacity:.35}`;

  function open(box, K) {
    if (!document.getElementById('hg-css')) { const st = document.createElement('style'); st.id = 'hg-css'; st.textContent = CSS; document.head.appendChild(st); }
    box.innerHTML = '<div class="hg"><canvas></canvas><div class="hg-menu"></div></div>';
    const root = box.firstChild, cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), menuEl = root.querySelector('.hg-menu');
    let closed = false, paused = false, state = 'menu', lvl = 0, L = null, t = 0, deaths = 0, lvlDeaths = 0, dead = 0, banner = 0, won = 0;
    const prog = K.store.get('hg-progress', { level: 0, deaths: 0 }); deaths = prog.deaths || 0;
    const P = { x: 0, y: 0 }, IN = { x: 0, y: 0, mvT: 0, keys: {} };
    let coins = [], saved = [], spawn = [0, 0], zoneOf = null;

    const cursorEl = document.getElementById('cursor');
    function phones(m) { if (cursorEl) cursorEl.style.visibility = m === 'play' ? 'hidden' : ''; K.send(m === 'play' ? { t: 'mode', m: 'pad', cfg: { title: 'Härtetest', stick: true, hint: 'Mit dem Kreis steuern. Kurz antippen für kleine Schritte.' } } : { t: 'mode', m: 'pointer' }); }
    function save() { K.store.set('hg-progress', { level: Math.max(prog.level || 0, lvl), deaths }); prog.level = Math.max(prog.level || 0, lvl); }

    function load(i) {
      lvl = i; const d = LEVELS[i]; t = 0; lvlDeaths = 0; dead = 0; banner = 2.6; won = 0;
      L = { map: d.map, enemies: d.enemies.map(e => Object.assign({}, e)), name: d.name, quip: d.quip };
      // grüne Zonen zu Gruppen zusammenfassen (für den Wiedereinstieg)
      zoneOf = {}; const zones = []; const key = (x, y) => y * W + x;
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const ch = d.map[y][x]; if (!'SCE'.includes(ch) || zoneOf[key(x, y)] != null) continue; const z = { ch, cells: [], id: zones.length }; const st = [[x, y]]; zoneOf[key(x, y)] = z.id; while (st.length) { const [a, b] = st.pop(); z.cells.push([a, b]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= Hh) continue; if (d.map[ny][nx] === ch && zoneOf[key(nx, ny)] == null) { zoneOf[key(nx, ny)] = z.id; st.push([nx, ny]); } } } zones.push(z); }
      L.zones = zones;
      const sz = zones.find(z => z.ch === 'S'); spawn = centroid(sz); P.x = spawn[0]; P.y = spawn[1];
      coins = d.coins.map(c => ({ x: c[0], y: c[1], got: false })); saved = coins.map(() => false); L.cp = sz.id;
      state = 'play'; phones('play'); save();
    }
    function centroid(z) { let sx = 0, sy = 0; for (const [x, y] of z.cells) { sx += x + 0.5; sy += y + 0.5; } return [sx / z.cells.length, sy / z.cells.length]; }
    const tileAt = (x, y) => { const tx = Math.floor(x), ty = Math.floor(y); if (tx < 0 || ty < 0 || tx >= W || ty >= Hh) return '#'; return L.map[ty][tx]; };
    const solid = (x, y) => tileAt(x, y) === '#';
    const blockedAt = (x, y) => solid(x - PH, y - PH) || solid(x + PH - 1e-4, y - PH) || solid(x - PH, y + PH - 1e-4) || solid(x + PH - 1e-4, y + PH - 1e-4);

    function die() {
      if (dead > 0 || won) return; dead = 0.7; deaths++; lvlDeaths++; Sound.play('splat'); save();
    }
    function respawn() { const z = L.zones[L.cp]; [P.x, P.y] = centroid(z); coins.forEach((c, i) => c.got = saved[i]); }

    function update(dt) {
      t += dt; if (banner > 0) banner -= dt;
      if (dead > 0) { dead -= dt; if (dead <= 0) respawn(); return; }
      if (won > 0) { won -= dt; if (won <= 0) { if (lvl + 1 < LEVELS.length) load(lvl + 1); else finish(); } return; }
      // Eingabe
      if (performance.now() - IN.mvT > 260) { IN.x = 0; IN.y = 0; }
      let mx = IN.x + (IN.keys.r ? 1 : 0) - (IN.keys.l ? 1 : 0), my = IN.y + (IN.keys.d ? 1 : 0) - (IN.keys.u ? 1 : 0);
      const m = Math.hypot(mx, my);
      if (m > 0.2) { const sp = SPEED * (m > 0.55 ? 1 : 0.5); mx = mx / m * sp; my = my / m * sp; } else mx = my = 0;
      const steps = 3;
      for (let i = 0; i < steps; i++) {
        const nx = P.x + mx * dt / steps; if (!blockedAt(nx, P.y)) P.x = nx;
        const ny = P.y + my * dt / steps; if (!blockedAt(P.x, ny)) P.y = ny;
      }
      // Gegner
      for (const e of L.enemies) { const [ex, ey] = posOf(e, t); e.x = ex; e.y = ey; const qx = Math.max(P.x - PH, Math.min(ex, P.x + PH)), qy = Math.max(P.y - PH, Math.min(ey, P.y + PH)); if (Math.hypot(ex - qx, ey - qy) < ER * 0.92) { die(); return; } }
      // Münzen
      for (const c of coins) if (!c.got && Math.hypot(c.x - P.x, c.y - P.y) < 0.42) { c.got = true; Sound.play('coin'); }
      // Zonen
      const z = zoneOf[Math.floor(P.y) * W + Math.floor(P.x)];
      if (z != null) {
        const zone = L.zones[z];
        if (zone.ch === 'C' && L.cp !== z) { L.cp = z; saved = coins.map(c => c.got); Sound.play('tick'); }
        if (zone.ch === 'C' || zone.ch === 'S') saved = saved.map((s, i) => s || coins[i].got);
        if (zone.ch === 'E' && coins.every(c => c.got)) { won = 1.4; Sound.play('win'); }
      }
    }

    // ---------- Zeichnen ----------
    let T = 32, ox = 0, oy = 0, hud = 54;
    function resize() { const r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); hud = Math.max(44, r.height * 0.075); T = Math.floor(Math.min(r.width / (W + 0.4), (r.height - hud) / (Hh + 0.4))); ox = (r.width - T * W) / 2; oy = hud + (r.height - hud - T * Hh) / 2; }
    addEventListener('resize', resize);
    const X = x => ox + x * T, Y = y => oy + y * T;
    function draw() {
      const r = box.getBoundingClientRect();
      ctx.fillStyle = '#b4b6f8'; ctx.fillRect(0, 0, r.width, r.height);
      if (!L) return;
      // Boden und Zonen
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const ch = L.map[y][x]; if (ch === '#') continue; ctx.fillStyle = 'SCE'.includes(ch) ? '#b5f7a6' : ((x + y) % 2 ? '#dfe0fb' : '#f8f8ff'); ctx.fillRect(X(x), Y(y), T + 0.5, T + 0.5); }
      // Umriss der begehbaren Fläche
      ctx.strokeStyle = '#11111e'; ctx.lineWidth = Math.max(2, T * 0.09); ctx.lineCap = 'square'; ctx.beginPath();
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
        if (L.map[y][x] === '#') continue;
        const w = (a, b) => b < 0 || b >= Hh || a < 0 || a >= W || L.map[b][a] === '#';
        if (w(x, y - 1)) { ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x + 1), Y(y)); }
        if (w(x, y + 1)) { ctx.moveTo(X(x), Y(y + 1)); ctx.lineTo(X(x + 1), Y(y + 1)); }
        if (w(x - 1, y)) { ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x), Y(y + 1)); }
        if (w(x + 1, y)) { ctx.moveTo(X(x + 1), Y(y)); ctx.lineTo(X(x + 1), Y(y + 1)); }
      }
      ctx.stroke();
      // Münzen
      for (const c of coins) if (!c.got) { ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), T * 0.2, 0, Math.PI * 2); ctx.fillStyle = '#ffde00'; ctx.fill(); ctx.lineWidth = Math.max(1.5, T * 0.07); ctx.strokeStyle = '#11111e'; ctx.stroke(); }
      // Spieler
      const s = PH * 2 * T; let a = 1, sc = 1;
      if (dead > 0) { a = Math.max(0, dead / 0.7); sc = 1 + (1 - a) * 0.6; }
      ctx.globalAlpha = a; ctx.fillStyle = '#ff2a2a'; ctx.strokeStyle = '#11111e'; ctx.lineWidth = Math.max(2, T * 0.09);
      ctx.fillRect(X(P.x) - s * sc / 2, Y(P.y) - s * sc / 2, s * sc, s * sc); ctx.strokeRect(X(P.x) - s * sc / 2, Y(P.y) - s * sc / 2, s * sc, s * sc); ctx.globalAlpha = 1;
      // Gegner
      for (const e of L.enemies) { if (e.x == null) { [e.x, e.y] = posOf(e, t); } ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), T * ER, 0, Math.PI * 2); ctx.fillStyle = '#2140ff'; ctx.fill(); ctx.lineWidth = Math.max(1.5, T * 0.07); ctx.strokeStyle = '#11111e'; ctx.stroke(); }
      // Leiste oben
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, r.width, hud);
      ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(hud * 0.42)}px Nunito, Arial, sans-serif`; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left'; ctx.fillText(`LEVEL ${lvl + 1}/${LEVELS.length}`, 20, hud / 2);
      ctx.textAlign = 'center'; ctx.fillText(L.name.toUpperCase(), r.width / 2, hud / 2);
      ctx.textAlign = 'right'; ctx.fillText(`TODE: ${deaths}`, r.width - 20, hud / 2);
      const left = coins.filter(c => !c.got).length;
      if (coins.length) { ctx.fillStyle = '#ffde00'; ctx.font = `900 ${Math.round(hud * 0.32)}px Nunito, Arial, sans-serif`; ctx.fillText(left ? `Münzen übrig: ${left}` : 'Alle Münzen! Ab ins Ziel', r.width - 20, hud + 18); }
      // Level-Tafel
      if (banner > 0) {
        const k = Math.min(1, banner / 0.5, (2.6 - banner) / 0.3);
        ctx.globalAlpha = Math.max(0, k); ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, r.height * 0.36, r.width, r.height * 0.24);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `900 ${Math.round(r.height * 0.07)}px Nunito, Arial, sans-serif`; ctx.fillText(`Level ${lvl + 1}: ${L.name}`, r.width / 2, r.height * 0.45);
        ctx.font = `700 ${Math.round(r.height * 0.032)}px Nunito, Arial, sans-serif`; ctx.fillStyle = '#ffde00'; ctx.fillText(L.quip, r.width / 2, r.height * 0.535); ctx.globalAlpha = 1;
      }
    }

    // ---------- Menüs ----------
    function menu(html) { menuEl.innerHTML = html; menuEl.style.display = 'flex'; menuEl.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => act(b.dataset.a))); }
    function act(a) {
      if (a === 'start') { menuEl.style.display = 'none'; Sound.play('go'); load(Math.min(prog.level || 0, LEVELS.length - 1)); }
      else if (a === 'new') { menuEl.style.display = 'none'; deaths = 0; prog.level = 0; K.store.set('hg-progress', { level: 0, deaths: 0 }); Sound.play('go'); load(0); }
      else if (a === 'pick') { const n = prog.level || 0; menu(`<h2>Level wählen</h2><div class="hg-lv">${LEVELS.map((l, i) => `<button class="b hv ${i > n ? 'lock' : ''}" data-a="${i > n ? 'none' : 'lv' + i}">${i + 1}</button>`).join('')}</div><button class="b hv" data-a="title">Zurück</button>`); }
      else if (a.startsWith('lv')) { menuEl.style.display = 'none'; Sound.play('go'); load(+a.slice(2)); }
      else if (a === 'title') title();
      else if (a === 'back') K.closeChannel();
    }
    function title() {
      state = 'menu'; phones('menu'); const n = prog.level || 0, best = K.store.get('hg-best', null);
      menu(`<h1>DER HÄRTETEST</h1><h2>Zehn Level. Ein rotes Quadrat. Sehr viele blaue Punkte.</h2>
        <button class="b hv" data-a="start">${n > 0 ? `Weiter bei Level ${n + 1}` : 'Spielen'}</button>${n > 0 ? '<button class="b hv" data-a="new">Neu anfangen</button><button class="b hv" data-a="pick">Level wählen</button>' : ''}<button class="b hv" data-a="back">Zurück zum Menü</button>
        <p>Steuere das rote Quadrat ins grüne Ziel. Sammle vorher alle gelben Münzen. Blaue Punkte sind tödlich. Grüne Streifen in der Mitte merken sich deinen Fortschritt.<br>Handy: Kreis zum Steuern. Laptop: Pfeiltasten oder W A S D.<br>Tode bisher: ${deaths}${best != null ? ` · Bestes Ergebnis: ${best} Tode` : ''}</p>`);
    }
    function finish() {
      state = 'menu'; phones('menu'); Sound.play('fanfare'); const best = K.store.get('hg-best', null); if (best == null || deaths < best) K.store.set('hg-best', deaths);
      prog.level = 0; K.store.set('hg-progress', { level: 0, deaths: 0 });
      menu(`<h1>GESCHAFFT</h1><h2>Alle zehn Level. Mit ${deaths} Toden.</h2><p>${deaths < 50 ? 'Ernsthaft beeindruckend.' : deaths < 200 ? 'Respekt. Das war zäh.' : 'Aufgeben war offenbar keine Option.'}</p><button class="b hv" data-a="title">Hauptmenü</button>`);
      deaths = 0;
    }

    // ---------- Schleife und Eingabe ----------
    const keyMap = { KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' };
    const kd = e => { if (keyMap[e.code]) IN.keys[keyMap[e.code]] = true; };
    const ku = e => { if (keyMap[e.code]) IN.keys[keyMap[e.code]] = false; };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    resize(); title();
    return {
      onFrame(dt) { if (closed) return; if (!paused && state === 'play') update(Math.min(dt, 0.033)); draw(); },
      onButton(name, down) {
        if (state !== 'play') return false;
        const m = { UP: 'u', DOWN: 'd', LEFT: 'l', RIGHT: 'r' }[name];
        if (m) { IN.keys[m] = down; return true; }
        if (name === 'B' && down) { title(); return true; }
        return name === 'A';
      },
      onData(d) { if (d.t === 'mv' && state === 'play') { IN.x = d.x; IN.y = d.y; IN.mvT = performance.now(); return true; } if (d.t === 'm' && state === 'play') return true; return false; },
      onPause(p) { paused = p; IN.keys = {}; },
      onRemotes() { if (state === 'play') phones('play'); },
      close() { closed = true; if (cursorEl) cursorEl.style.visibility = ''; removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku); K.send({ t: 'mode', m: 'pointer' }); },
    };
  }

  const tileSVG = big => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">
    <rect width="320" height="200" fill="#b4b6f8"/>
    <g>${Array.from({ length: 8 }, (_, i) => Array.from({ length: 4 }, (_, j) => `<rect x="${60 + i * 25}" y="${48 + j * 25}" width="25" height="25" fill="${(i + j) % 2 ? '#dfe0fb' : '#f8f8ff'}"/>`).join('')).join('')}</g>
    <rect x="20" y="73" width="40" height="50" fill="#b5f7a6"/><rect x="260" y="73" width="40" height="50" fill="#b5f7a6"/>
    <path d="M60 48 H260 V73 H300 V123 H260 V148 H60 V123 H20 V73 H60Z" fill="none" stroke="#11111e" stroke-width="4"/>
    <rect x="32" y="88" width="18" height="18" fill="#ff2a2a" stroke="#11111e" stroke-width="3"/>
    ${[90, 140, 190, 240].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 128 : 66}" r="9" fill="#2140ff" stroke="#11111e" stroke-width="3"/>`).join('')}
    <circle cx="165" cy="98" r="8" fill="#ffde00" stroke="#11111e" stroke-width="3"/>
    ${big ? '<text x="160" y="186" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="24" fill="#ff2a2a" stroke="#11111e" stroke-width="5" paint-order="stroke">Der Härtetest</text>' : '<text x="160" y="30" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="20" fill="#11111e">HÄRTETEST</text>'}</svg>`;

  const HardChannel = { id: 'hardest', name: 'Härtetest', music: 'game', tile: el => el.innerHTML = tileSVG(0), preview: el => el.innerHTML = tileSVG(1), open };
  if (window.K && K.addChannel) K.addChannel(HardChannel); else addEventListener('load', () => K.addChannel(HardChannel));
})();
