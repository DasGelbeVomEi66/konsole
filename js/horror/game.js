// Horror-Kanal „St. Aurel“: Flucht aus einer Heilanstalt im Herbst 1987. Ego-Perspektive, keine Waffen.
// Taschenlampe mit begrenzter Batterie, Akten zum Finden, Schränke und Betten zum Verstecken.
// Sechs Ebenen: Verwaltung, Station B, Kanäle, Zellentrakt, Bäder, Kapelle.
import * as THREE from '../../lib/three.module.min.js';
import { LEVELS, DOCS, DOC_COUNT, INTRO, OUTRO } from './asylum-maps.js';
import { buildLevel, propMats, CELL } from './asylum-build.js';
import { makeInmate } from './inmate.js';
import { makeAudio } from './audio.js';
import { makeDust, makeRain } from './fx.js';

const V3 = THREE.Vector3, TAU = Math.PI * 2, clamp = THREE.MathUtils.clamp;
const R = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
const SAVE = 'hr4-save';

const CSS = `.hr{position:absolute;top:0;right:0;bottom:0;left:0;background:#000;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#d8d2c4}
.hr canvas{position:absolute;top:0;left:0;width:100%;height:100%;display:block}
.hr-sub{position:absolute;left:12%;right:12%;bottom:9%;text-align:center;font-size:clamp(17px,1.9vw,26px);font-style:italic;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .6s}
.hr-hint{position:absolute;left:50%;top:50%;transform:translate(-50%,26px);font-size:clamp(14px,1.4vw,19px);font-family:Arial,sans-serif;letter-spacing:.06em;opacity:0;transition:opacity .25s;text-shadow:0 1px 4px #000;color:#cfc8b8;white-space:nowrap}
.hr-dot{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:rgba(220,210,190,.5);opacity:0;transition:opacity .25s}
.hr-goal{position:absolute;left:3%;top:4%;font-family:Arial,sans-serif;font-size:clamp(13px,1.25vw,17px);color:#b8b2a2;opacity:0;transition:opacity 1.2s;text-shadow:0 1px 3px #000;max-width:42%}
.hr-goal b{display:block;font-size:11px;letter-spacing:.2em;color:#8a8478;margin-bottom:4px;font-weight:normal}
.hr-inv{position:absolute;right:3%;bottom:5%;font-family:Arial,sans-serif;font-size:14px;color:#a8a294;text-align:right;text-shadow:0 1px 3px #000;line-height:1.5}
.hr-docs{position:absolute;right:3%;top:4%;font-family:Arial,sans-serif;font-size:13px;letter-spacing:.12em;color:#8a8478;opacity:0;transition:opacity 1s;text-shadow:0 1px 3px #000}
.hr-bat{position:absolute;left:3%;bottom:5%;width:64px;height:12px;border:1px solid rgba(200,190,170,.5);opacity:.75;transition:opacity 1s}.hr-bat i{position:absolute;left:1px;top:1px;bottom:1px;background:#c8c0a8}.hr-bat:after{content:'';position:absolute;right:-5px;top:3px;width:3px;height:5px;background:rgba(200,190,170,.5)}
.hr-fade{position:absolute;top:0;right:0;bottom:0;left:0;background:#000;pointer-events:none;opacity:1}
.hr-slats{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;display:none;background:repeating-linear-gradient(180deg,#000 0,#000 4.2vh,rgba(0,0,0,0) 4.2vh,rgba(0,0,0,0) 7.2vh),radial-gradient(ellipse at center,rgba(0,0,0,0) 20%,#000 75%)}
.hr-bed{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;display:none;background:linear-gradient(180deg,#000 0,#000 34%,rgba(0,0,0,.6) 40%,rgba(0,0,0,0) 48%,rgba(0,0,0,0) 88%,rgba(0,0,0,.8) 100%),radial-gradient(ellipse at center 60%,rgba(0,0,0,0) 30%,#000 85%)}
.hr-breath{position:absolute;left:50%;bottom:24%;width:220px;height:6px;margin-left:-110px;background:rgba(255,255,255,.12);display:none}
.hr-breath i{display:block;height:100%;background:#c8d0d8;width:100%}
.hr-note{position:absolute;top:0;right:0;bottom:0;left:0;background:rgba(0,0,0,.75);display:none;align-items:center;justify-content:center;flex-direction:column}
.hr-note img{max-height:82vh;max-width:90vw;box-shadow:0 20px 60px #000;transform:rotate(-.6deg)}
.hr-note small,.hr-menu small{margin-top:14px;font-family:Arial,sans-serif;color:#8a8478;font-size:15px}
.hr-menu{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(ellipse at center,rgba(0,0,0,.1),rgba(0,0,0,.8))}
.hr-menu h1{font-size:clamp(56px,9vw,140px);letter-spacing:.3em;margin:0 0 0 .3em;font-weight:normal;color:#cfc6b0;text-shadow:0 0 30px rgba(0,0,0,.9),0 0 3px #000}
.hr-menu h2{font-weight:normal;font-style:italic;font-size:clamp(16px,1.8vw,24px);color:#8f887a;margin:4px 0 36px}
.hr-menu .b{display:block;min-width:300px;margin:8px;padding:12px 30px;background:rgba(20,18,14,.6);border:1px solid #5a5446;color:#d8d2c4;font-family:Georgia,serif;font-size:22px;letter-spacing:.08em;transition:background .2s,border-color .2s}
.hr-menu .b.hover{background:rgba(90,20,14,.65);border-color:#c8a080}
.hr-menu p{max-width:700px;color:#8a8478;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;margin-top:26px}
.hr-chap{position:absolute;left:0;right:0;top:36%;text-align:center;font-size:clamp(30px,4vw,56px);letter-spacing:.25em;color:#d8d0bc;text-shadow:0 0 20px #000;opacity:0;transition:opacity 1.5s;pointer-events:none}.hr-chap small{display:block;font-size:14px;letter-spacing:.5em;color:#8a8478;margin-bottom:10px;font-family:Arial,sans-serif}
.hr-intro{max-width:780px;font-size:clamp(20px,2.2vw,30px);line-height:1.6;color:#cfc6b0;transition:opacity 1.2s}
.hr-load{position:absolute;bottom:6%;right:5%;font-style:italic;color:#6a6458}`;

export function openHorror(box, K) {
  if (!document.getElementById('hr-css')) { const st = document.createElement('style'); st.id = 'hr-css'; document.head.appendChild(st); }
  document.getElementById('hr-css').textContent = CSS;
  box.innerHTML = `<div class="hr"><canvas></canvas><div class="hr-slats"></div><div class="hr-bed"></div><div class="hr-dot"></div><div class="hr-hint"></div><div class="hr-sub"></div><div class="hr-goal"></div><div class="hr-docs"></div><div class="hr-chap"></div><div class="hr-inv"></div><div class="hr-bat"><i></i></div><div class="hr-breath"><i></i></div>
    <div class="hr-note"><img alt="Akte"><small>A oder B: weglegen</small></div><div class="hr-menu"></div><div class="hr-fade"></div></div>`;
  const root = box.firstChild, q = s => root.querySelector(s), canvas = q('canvas');
  const cursorEl = document.getElementById('cursor');
  let closed = false, paused = false;

  // ---------- Renderer ----------
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); if (!renderer.capabilities.isWebGL2) throw new Error('webgl1'); }
  catch (e) { q('.hr-menu').innerHTML = '<h2>Dieser Browser kann kein 3D (WebGL 2). Bitte am Laptop in Edge spielen.</h2>'; q('.hr-fade').style.opacity = 0; return { close() {} }; }
  const DPR = Math.min(devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(DPR); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#000');
  scene.fog = new THREE.FogExp2('#050504', 0.06);
  const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.06, 90); cam.rotation.order = 'YXZ'; scene.add(cam);

  // ---------- Nachbearbeitung: SSAO, Bloom, Kantenglättung, Filmlook ----------
  const post = (() => {
    const hf = THREE.HalfFloatType;
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: hf }); rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
    const rAO = new THREE.WebGLRenderTarget(4, 4), rAO2 = new THREE.WebGLRenderTarget(4, 4);
    const rA = new THREE.WebGLRenderTarget(4, 4, { type: hf }), rB = new THREE.WebGLRenderTarget(4, 4, { type: hf });
    const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
    const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const ao = new THREE.ShaderMaterial({ uniforms: { tD: { value: null }, pInv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() }, rad: { value: 0.5 } }, vertexShader: vs,
      fragmentShader: `uniform sampler2D tD; uniform mat4 pInv, proj; uniform vec2 res; uniform float rad; varying vec2 vUv;
        vec3 vp(vec2 uv){ float d=texture2D(tD,uv).x; vec4 c=vec4(uv*2.-1., d*2.-1., 1.); vec4 v=pInv*c; return v.xyz/v.w; }
        void main(){ float d=texture2D(tD,vUv).x; if(d>=.9999){ gl_FragColor=vec4(1.); return; }
          vec3 P=vp(vUv); vec2 px=1./res; vec3 N=normalize(cross(vp(vUv+vec2(px.x,0.))-P, vp(vUv+vec2(0.,px.y))-P));
          float rn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453), o=0.;
          for(int i=0;i<12;i++){ float a=(float(i)+rn)*2.39996, r=(float(i)+.5)/12.;
            vec3 S=P+vec3(cos(a),sin(a),0.)*r*rad+N*rad*.35*r; vec4 sp=proj*vec4(S,1.); vec2 su=sp.xy/sp.w*.5+.5;
            vec3 Q=vp(su), v=Q-P; float l=length(v); o+=max(0.,dot(N,v/max(l,1e-4))-.12)*smoothstep(rad*2.2,0.,l); }
          gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.2,0.,1.)),1.); }` });
    const bright = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.55,1.8,l),1.); }' });
    const blur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: vs,
      fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.38).rgb+texture2D(t,vUv-d*1.38).rgb)*.316; c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }' });
    const comp = new THREE.ShaderMaterial({
      uniforms: { tS: { value: null }, tB: { value: null }, tAO: { value: null }, time: { value: 0 }, fear: { value: 0 }, red: { value: 0 }, fade: { value: 1 }, exposure: { value: 1.3 }, res: { value: new THREE.Vector2(1, 1) }, shake: { value: 0 }, aoK: { value: 0.95 }, tint: { value: new THREE.Vector3(1, 1, 1) } },
      vertexShader: vs,
      fragmentShader: `uniform sampler2D tS,tB,tAO; uniform float time,fear,red,fade,exposure,shake,aoK; uniform vec2 res; uniform vec3 tint; varying vec2 vUv;
        vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
        float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
        vec3 fxaa(vec2 uv){ vec2 px=1./res; vec3 c=texture2D(tS,uv).rgb; float lc=lum(c), ln=lum(texture2D(tS,uv+vec2(0.,px.y)).rgb), ls=lum(texture2D(tS,uv-vec2(0.,px.y)).rgb), le=lum(texture2D(tS,uv+vec2(px.x,0.)).rgb), lw=lum(texture2D(tS,uv-vec2(px.x,0.)).rgb);
          float mx=max(lc,max(max(ln,ls),max(le,lw))), mn=min(lc,min(min(ln,ls),min(le,lw))); if(mx-mn<max(.04,mx*.12)) return c;
          vec2 dir=vec2(-((ln+ls)-(le+lw)), (lw+le)-(ln+ls)); dir=normalize(dir+1e-5)*px*1.2;
          return .5*(texture2D(tS,uv+dir*.5).rgb+texture2D(tS,uv-dir*.5).rgb)*.6+c*.4; }
        void main(){
          vec2 c0=vUv-.5; float r2=dot(c0,c0);
          vec2 uv=.5+c0*(1.-.05*r2-fear*.04*r2);
          uv+=vec2(sin(uv.y*24.+time*2.7),cos(uv.x*19.+time*2.1))*.0004*fear*fear;
          uv+=(vec2(hash(vec2(time,1.)),hash(vec2(1.,time)))-.5)*shake*.02;
          vec2 c=uv-.5; float ca=(.0014+fear*.006)*(.3+r2*4.);
          vec3 col=fxaa(uv); col.r=mix(col.r,texture2D(tS,uv+c*ca).r,.8); col.b=mix(col.b,texture2D(tS,uv-c*ca).b,.8);
          float a=texture2D(tAO,uv).r; col*=mix(1.,a,aoK);
          col+=texture2D(tB,uv).rgb*1.05;
          col*=exposure*tint; col=aces(col);
          float l=lum(col); col=mix(vec3(l),col,.6-fear*.25);
          col*=mix(vec3(.74,.9,.84),vec3(1.05,.99,.82),smoothstep(0.,.6,l));
          col*=.95+.05*sin(time*.7);
          col=pow(col,vec3(1./2.2));
          float v=smoothstep(.88,.1-fear*.1,length(c0*vec2(1.2,1.)));
          col*=mix(.03,1.,v*v*(3.-2.*v));
          col+=(hash(vUv*res+fract(time*7.31)*91.7)-.5)*(.075+fear*.06)*(1.2-l);
          col+=(hash(vec2(floor(vUv.y*res.y*.5),floor(time*24.)))-.5)*.008;
          col=mix(col,vec3(.35,0.,0.),red*(1.-v*.4));
          col*=1.-fade;
          gl_FragColor=vec4(col,1.);
        }` });
    let W = 4, Hh = 4;
    return {
      comp,
      setSize(w, h) { W = w; Hh = h; rt.setSize(w, h); rAO.setSize(w >> 1, h >> 1); rAO2.setSize(w >> 1, h >> 1); rA.setSize(w >> 2, h >> 2); rB.setSize(w >> 2, h >> 2); comp.uniforms.res.value.set(w, h); ao.uniforms.res.value.set(w, h); },
      render() {
        renderer.setRenderTarget(rt); renderer.render(scene, cam);
        ao.uniforms.tD.value = rt.depthTexture; ao.uniforms.proj.value.copy(cam.projectionMatrix); ao.uniforms.pInv.value.copy(cam.projectionMatrixInverse);
        quad.material = ao; renderer.setRenderTarget(rAO); renderer.render(qs, qc);
        quad.material = blur; blur.uniforms.t.value = rAO.texture; blur.uniforms.d.value.set(1.5 / (W >> 1), 0); renderer.setRenderTarget(rAO2); renderer.render(qs, qc);
        blur.uniforms.t.value = rAO2.texture; blur.uniforms.d.value.set(0, 1.5 / (Hh >> 1)); renderer.setRenderTarget(rAO); renderer.render(qs, qc);
        quad.material = bright; bright.uniforms.t.value = rt.texture; renderer.setRenderTarget(rA); renderer.render(qs, qc);
        quad.material = blur;
        for (let i = 0; i < 2; i++) {
          blur.uniforms.t.value = rA.texture; blur.uniforms.d.value.set(4 / W * (i + 1), 0); renderer.setRenderTarget(rB); renderer.render(qs, qc);
          blur.uniforms.t.value = rB.texture; blur.uniforms.d.value.set(0, 4 / Hh * (i + 1)); renderer.setRenderTarget(rA); renderer.render(qs, qc);
        }
        quad.material = comp; comp.uniforms.tS.value = rt.texture; comp.uniforms.tB.value = rA.texture; comp.uniforms.tAO.value = rAO.texture; renderer.setRenderTarget(null); renderer.render(qs, qc);
      },
      dispose() { for (const r of [rt, rAO, rAO2, rA, rB]) r.dispose(); },
    };
  })();
  function resize() { const w = box.clientWidth || innerWidth, h = box.clientHeight || innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post.setSize(Math.round(w * DPR), Math.round(h * DPR)); }
  addEventListener('resize', resize);

  // ---------- Lichter ----------
  const hemi = new THREE.HemisphereLight('#5a6470', '#141010', 0.035); scene.add(hemi);
  const flash = new THREE.SpotLight('#fff0dc', 0, 26, 0.48, 0.65, 1.6);
  flash.castShadow = true; flash.shadow.mapSize.set(1024, 1024); flash.shadow.bias = -0.0004; flash.shadow.normalBias = 0.02; flash.shadow.camera.near = 0.1;
  scene.add(flash); scene.add(flash.target);
  // sichtbarer Lichtkegel der Taschenlampe im Staub
  const beamGeo = new THREE.CylinderGeometry(0.03, 2.0, 8, 28, 1, true); beamGeo.translate(0, -4, 0); beamGeo.rotateX(-Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying float vZ; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vZ=position.z/8.; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform float k,t; varying float vZ; varying vec3 vN; varying vec3 vV; varying vec3 vW; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); } void main(){ float e=pow(abs(dot(vN,vV)),2.5); float n=.75+.25*sin(vW.x*1.7+t*.4)*sin(vW.z*1.3-t*.3)*sin(vW.y*2.1+t*.2); float a=k*e*pow(1.-vZ,2.)*smoothstep(0.,.08,vZ)*n*.035; gl_FragColor=vec4(vec3(1.,.93,.8)*a,1.); }' }));
  beam.frustumCulled = false; beam.renderOrder = 7; scene.add(beam);
  const POOL = 14, pool = []; for (let i = 0; i < POOL; i++) { const l = new THREE.PointLight('#dfe8ff', 0, 10, 1.7); scene.add(l); pool.push(l); }
  const moon = new THREE.DirectionalLight('#8aa0c8', 0); moon.position.set(60, 40, 10); scene.add(moon); scene.add(moon.target);

  // ---------- Zustand ----------
  q('.hr-menu').innerHTML = '<div class="hr-load">Lädt …</div>'; q('.hr-fade').style.opacity = 0;
  let flies = null;
  let L = null, G = null, LV = null, lvI = 0, A = null, dust = null, sparkPts = null, rain = null;
  const P = { pos: new V3(), yaw: 0, pitch: 0, vel: new V3(), eyeK: 0, floorY: 0, crouch: false, run: false, stamina: 1, bob: 0, lastStep: 0, lamp: true, lampWas: true, lampDir: new V3(0, 0, -1), moving: 0, hidden: null, breath: 1, holding: false, heavy: 0, yawTarget: null, pitchTarget: null, bedK: 0, bedT: 0, bobK: 0 };
  const IN = { mx: 0, my: 0, mvT: 0, lx: 0, ly: 0, lkT: 0, keys: {} };
  let mode = 'load', gen = 0, gtime = 0, waits = [], items = [], note = null, noteRead = null;
  const S = { tension: 0, fear: 0, fade: 1, fadeTarget: 0, fadeSpeed: 1.2, red: 0, shake: 0, noise: [], lit: 0, blackout: 0, ambT: 20, bat: 1, lvT: 0, playT: 0, waterLow: false, rainK: 0, thunderT: 30, flashK: 0,
    inv: new Set(), docs: new Set(), used: new Set(), taken: new Set(), unlocked: new Set(), fired: new Set(), woken: new Set() };
  const foes = [];
  const fwdV = new V3(0, 0, -1);
  const sub = (txt, dur = 4) => { const e = q('.hr-sub'); e.textContent = txt; e.style.opacity = 1; clearTimeout(sub.t); sub.t = setTimeout(() => e.style.opacity = 0, dur * 1000); };
  const sleep = s => new Promise(res => waits.push({ end: gtime + s, res, g: gen }));
  const until = fn => new Promise(res => waits.push({ fn, res, g: gen }));
  const store = { get: (k, d) => K.store.get(k, d), set: (k, v) => K.store.set(k, v) };
  async function say(lines, g = gen) { for (const l of lines) { if (g !== gen) return; sub(l, Math.max(3.2, l.length / 14)); await sleep(Math.max(3.4, l.length / 13)); } }
  function chapter(n, name) { const e = q('.hr-chap'); e.innerHTML = '<small>KAPITEL ' + n + '</small>' + name; e.style.opacity = 1; clearTimeout(chapter.t); chapter.t = setTimeout(() => e.style.opacity = 0, 4500); }

  // ---------- Ziele und Inventar ----------
  const itemById = id => { for (const k in LV.items) if (LV.items[k].id === id) return LV.items[k]; return null; };
  const has1 = id => S.inv.has(id) || S.used.has(id);
  const has = id => Array.isArray(id) ? id.every(has1) : has1(id);
  const firstMissing = id => Array.isArray(id) ? id.find(x => !has1(x)) : id;
  function goalText() {
    const need = id0 => { const id = firstMissing(id0); const it = itemById(id); if (!it) return 'Weg finden'; if (it.kind === 'use') return it.need && !has(it.need) ? need(it.need) : it.label; return (it.kind === 'key' ? 'Finden: ' : '') + it.label.replace(/^Schlüssel /, 'Schlüssel '); };
    for (const d of L.doors) if (d.kind === 'L' && !S.unlocked.has('L' + d.lock)) { const lk = LV.locks[d.lock]; return has(lk.need) ? 'Die verschlossene Tür aufschließen' : need(lk.need); }
    for (const d of L.doors) if (d.kind === 'g') { const gt = LV.gates[d.gate]; if (!has(gt.need)) return need(gt.need); }
    if (LV.exit.need && !has(LV.exit.need)) return need(LV.exit.need);
    return 'Weiter: ' + LV.exit.label;
  }
  let lastGoal = '';
  function setGoal(force) { const t = goalText(); if (!force && t === lastGoal) return; lastGoal = t; const e = q('.hr-goal'); e.innerHTML = '<b>ZIEL</b>' + t; e.style.opacity = 1; clearTimeout(setGoal.t); setGoal.t = setTimeout(() => e.style.opacity = 0, 8000); }
  function inv() {
    const names = []; for (const k in LV.items) { const it = LV.items[k]; if (it.kind === 'key' && S.inv.has(it.id) && !consumed(it.id)) names.push(it.label); }
    q('.hr-inv').innerHTML = names.join('<br>');
    q('.hr-bat i').style.width = Math.round(S.bat * 60) + 'px'; q('.hr-bat i').style.background = S.bat < 0.15 ? '#c84030' : '#c8c0a8';
  }
  const consumed = id => (LV.locks || []).some((lk, i) => (lk.need === id || (Array.isArray(lk.need) && lk.need.includes(id))) && S.unlocked.has('L' + i));
  function showDocs() { const e = q('.hr-docs'); e.textContent = 'AKTEN ' + S.docs.size + ' / ' + DOC_COUNT; e.style.opacity = 1; clearTimeout(showDocs.t); showDocs.t = setTimeout(() => e.style.opacity = 0, 4000); }

  function phones(m) {
    if (m === 'play') K.send({ t: 'mode', m: 'pad', cfg: { title: 'St. Aurel', dark: true, twin: true, buttons: [{ b: 'USE', label: 'Benutzen', color: '#3d4145' }, { b: 'LAMP', label: 'Lampe', color: '#5a4a1a' }, { b: 'CROUCH', label: 'Ducken', color: '#3d4145' }] } });
    else if (m === 'hide') K.send({ t: 'mode', m: 'pad', cfg: { title: 'Versteckt', dark: true, twin: true, buttons: [{ b: 'USE', label: 'Luft anhalten', color: '#2a3a4a' }, { b: 'EXIT', label: 'Raus', color: '#3d4145' }] } });
    else K.send({ t: 'mode', m: 'pointer' });
    if (cursorEl) cursorEl.style.visibility = (m === 'play' || m === 'hide') ? 'hidden' : '';
  }
  // Akte als Papierbild: Schreibmaschine, Flecken, automatischer Zeilenumbruch
  function docCanvas(d) {
    const W = 640, H = 880, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ddd2b2'); g.addColorStop(1, '#b8a982'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { const px = R(0, W), py = R(0, H), r = R(30, 170), gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, `rgba(110,80,30,${R(0.05, 0.22)})`); gg.addColorStop(1, 'rgba(110,80,30,0)'); x.fillStyle = gg; x.fillRect(px - r, py - r, r * 2, r * 2); }
    x.strokeStyle = 'rgba(120,60,50,.25)'; x.beginPath(); x.moveTo(70, 0); x.lineTo(70, H); x.stroke();
    for (let y = 150; y < H - 30; y += 34) { x.strokeStyle = 'rgba(60,80,110,.08)'; x.beginPath(); x.moveTo(0, y + 8); x.lineTo(W, y + 8); x.stroke(); }
    let fs = 30; x.font = `bold ${fs}px "Courier New", monospace`; while (x.measureText(d.title).width > W - 120 && fs > 18) { fs--; x.font = `bold ${fs}px "Courier New", monospace`; }
    x.fillStyle = '#2a2418'; x.fillText(d.title, 90, 80);
    x.font = '24px "Courier New", monospace'; let y = 150; const maxW = W - 130;
    for (const raw of d.lines) {
      const red = raw.startsWith('!'), words = raw.replace(/^!/, '').split(' '); let line = '';
      const flush = () => { x.fillStyle = red ? '#6a1010' : '#2a2418'; x.globalAlpha = R(0.82, 1); x.fillText(line, 90 + R(-1, 1), y); x.globalAlpha = 1; y += 34; line = ''; };
      if (!words.join('')) { y += 34; continue; }
      for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { flush(); line = w; } else line = t; }
      flush();
    }
    if (d.blood) for (let i = 0; i < 7; i++) { const px = R(W * 0.45, W), py = R(H * 0.55, H), r = R(10, 55), gg = x.createRadialGradient(px, py, 0, px, py, r); gg.addColorStop(0, 'rgba(70,5,5,.85)'); gg.addColorStop(1, 'rgba(70,5,5,0)'); x.fillStyle = gg; x.fillRect(px - r, py - r, r * 2, r * 2); }
    const img = x.getImageData(0, 0, W, H), dd = img.data; for (let i = 0; i < dd.length; i += 4) { const n = (Math.random() - 0.5) * 18; dd[i] += n; dd[i + 1] += n; dd[i + 2] += n; } x.putImageData(img, 0, 0);
    return c;
  }
  function showDoc(key) { note = true; q('.hr-note img').src = docCanvas(DOCS[key]).toDataURL(); q('.hr-note').style.display = 'flex'; A.paper(); }
  function hideNote() { note = null; q('.hr-note').style.display = 'none'; A.paper(); if (noteRead) { const k = noteRead; noteRead = null; fire('read:' + k); } }

  // ---------- Raster ----------
  const doorMap = new Map();
  const doorAt = (c, r) => doorMap.get(r * 1000 + c);
  const doorPassable = d => d.kind === 'g' ? d.open > 0.85 : d.open > 0.7;
  function blockedP(c, r) { const ch = G.at(c, r); if (ch === '#') return 'full'; const d = doorAt(c, r); if (d && !doorPassable(d)) return d; return null; }
  function pushOut(p, x0, x1, z0, z1, r) {
    const qx = clamp(p.x, x0, x1), qz = clamp(p.z, z0, z1), dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
    if (d < r) { if (d > 1e-5) { p.x = qx + dx / d * r; p.z = qz + dz / d * r; } else { const l = p.x - x0, rr = x1 - p.x, t = p.z - z0, b = z1 - p.z, m = Math.min(l, rr, t, b); if (m === l) p.x = x0 - r; else if (m === rr) p.x = x1 + r; else if (m === t) p.z = z0 - r; else p.z = z1 + r; } }
  }
  function collide(p, r = 0.3) {
    for (let it = 0; it < 2; it++) {
      const [c0, r0] = G.cellOf(p.x, p.z);
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const c = c0 + dc, rr = r0 + dr, b = blockedP(c, rr); if (!b) continue;
        let x0 = c * CELL, x1 = x0 + CELL, z0 = rr * CELL, z1 = z0 + CELL;
        if (b !== 'full') { if (b.passX) { x0 = b.x - 0.1; x1 = b.x + 0.1; } else { z0 = b.z - 0.1; z1 = b.z + 0.1; } }
        pushOut(p, x0, x1, z0, z1, r);
      }
      for (const s of L.solids) if (p.x > s.x0 - 0.6 && p.x < s.x1 + 0.6 && p.z > s.z0 - 0.6 && p.z < s.z1 + 0.6) pushOut(p, s.x0, s.x1, s.z0, s.z1, r);
    }
  }
  function los(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.3);
    for (let i = 1; i < n; i++) { const x = a.x + dx * i / n, z = a.z + dz * i / n, [c, r] = G.cellOf(x, z), ch = G.at(c, r); if (ch === '#') return false; const d = doorAt(c, r); if (d && (d.kind === 'd' || d.kind === 'L') && d.open < 0.5) return false; }
    return true;
  }
  function navBlocked(c, r) {
    const ch = G.at(c, r); if (ch === '#' || ch === 'G' || ch === 'B') return true;
    if (L.navBlock.has(r * G.W + c)) return true;
    const d = doorAt(c, r); if (d) { if (d.kind === 'L' && d.locked) return true; if (d.kind === 'g' && d.open < 0.85) return true; }
    return false;
  }
  function bfs(from, to) {
    const W = G.W, N = W * G.H, prev = new Int32Array(N).fill(-1), s = from[1] * W + from[0], t = to[1] * W + to[0];
    if (s === t) return [to]; const qq = [s]; prev[s] = s; let h = 0;
    while (h < qq.length) { const u = qq[h++]; if (u === t) break; const uc = u % W, ur = (u / W) | 0;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = uc + dc, r = ur + dr; if (c < 0 || r < 0 || c >= W || r >= G.H) continue; const v = r * W + c; if (prev[v] !== -1) continue; if (v !== t && navBlocked(c, r)) continue; prev[v] = u; qq.push(v); } }
    if (prev[t] === -1) return null; const path = []; let u = t; while (u !== s) { path.push([u % W, (u / W) | 0]); u = prev[u]; } return path.reverse();
  }
  let navCells = [];

  // ---------- Leuchten ----------
  const tmpCol = new THREE.Color();
  function updateLights(dt) {
    const pp = P.pos; let litSum = 0;
    const cand = [];
    for (const f of L.fixtures) {
      let target = f.kind === 'exit' ? 0.6 : f.kind === 'fire' || f.kind === 'tank' || f.kind === 'moon' ? 1 : f.fate <= 2 ? 0 : f.fate <= 5 ? 0.7 : f.fate <= 7 ? 0.55 : 0.9;
      if (f.kind === 'fire') target = 0.8 + Math.sin(gtime * 11 + f.x) * 0.12 + Math.sin(gtime * 27 + f.z * 3) * 0.08;
      if (f.kind === 'candle' || f.kind === 'chand') target = 0.7 + Math.sin(gtime * 9 + f.x * 3) * 0.08 + Math.sin(gtime * 23 + f.z) * 0.06;
      if (S.blackout > 0 && !['candle', 'chand', 'fire', 'moon'].includes(f.kind)) target = 0;
      const flick = f.fate >= 3 && f.fate <= 5;
      if (target > 0 && flick && Math.random() < 0.06) f.dip = R(0.04, 0.4);
      for (const e of foes) if (e.active && Math.abs(e.pos.x - f.x) < 6 && Math.abs(e.pos.z - f.z) < 6 && Math.random() < 0.03 && f.kind !== 'candle') f.dip = R(0.05, 0.25);
      if (f.dip > 0) { f.dip -= dt; target *= 0.03; }
      if (f.flashT > 0) { f.flashT -= dt; target = 1.4; }
      f.cur += (target - f.cur) * Math.min(1, dt * 24);
      if (f.inst) { const k = f.kind === 'candle' ? 4 : f.kind === 'exit' ? 2 : 3.2; tmpCol.setHex(f.col).multiplyScalar(f.cur * k + (f.kind === 'tube' ? 0.03 : 0)); f.inst.setColorAt(f.ii, tmpCol); f.inst.instanceColor.needsUpdate = true; }
      if (f.cone != null) L.cones.geometry.attributes.aI.array[f.cone] = f.cur * (f.kind === 'globe' ? 0.8 : f.kind === 'post' ? 0.9 : 1);
      f.d2 = (f.x - pp.x) ** 2 + (f.z - pp.z) ** 2;
      if (f.cur > 0.05 && f.d2 < 49 && f.kind !== 'exit') litSum = Math.max(litSum, f.cur * (1 - Math.sqrt(f.d2) / 7));
      if (f.cur > 0.02 && f.d2 < 500 && !f.quiet) { const i = f.kind === 'tube' ? 4.4 : f.kind === 'globe' ? 3.2 : f.kind === 'cage' ? 2.6 : f.kind === 'fire' ? 6 : f.kind === 'tank' ? 2.4 : f.kind === 'candle' ? 2.6 : f.kind === 'oplamp' ? 8 : f.kind === 'post' ? 7 : f.kind === 'moon' ? 3.5 : f.kind === 'chand' ? 7 : 1.2; cand.push({ x: f.x, y: f.y - (f.kind === 'tube' ? 0.1 : 0), z: f.z, i: f.cur * i, col: f.col, d2: f.d2, dist: f.kind === 'fire' ? 10 : f.kind === 'tank' ? 6 : f.kind === 'candle' ? 7 : f.kind === 'post' ? 14 : f.kind === 'exit' ? 4 : f.kind === 'moon' ? 12 : f.kind === 'chand' ? 15 : 10 }); }
    }
    if (L.cones) L.cones.geometry.attributes.aI.needsUpdate = true;
    S.lit = litSum;
    cand.sort((a, b) => a.d2 - b.d2);
    for (let i = 0; i < POOL; i++) {
      const l = pool[i], c = cand[i];
      if (!c) { l.intensity = 0; continue; }
      const fadeK = clamp((22 - Math.sqrt(c.d2)) / 6, 0, 1);
      l.position.set(c.x, c.y, c.z); l.color.setHex(c.col); l.distance = c.dist; l.intensity = c.i * fadeK;
    }
  }

  // ---------- Türen ----------
  function updateDoors(dt) {
    for (const d of L.doors) {
      const near = (p, r) => Math.abs(p.x - d.x) < r && Math.abs(p.z - d.z) < r;
      let want = d.target, who = null;
      if (d.kind === 'g') { const gt = LV.gates[d.gate]; want = has(gt.need) ? 1 : 0; }
      else if (!d.locked) {
        if (!P.hidden && near(P.pos, 1.5) && mode === 'play') { want = 1; who = P.pos; }
        for (const e of foes) if (e.active && !e.sleepy && near(e.pos, 1.7)) { want = 1; who = e.pos; }
      }
      if (want > d.target) {
        d.target = want;
        if (who) { const lz = (who.x - d.x) * Math.sin(d.ry) + (who.z - d.z) * Math.cos(d.ry); d.side = lz > 0 ? 1 : -1; }
        const pos = new V3(d.x, 1.2, d.z);
        if (d.kind === 'q') { A.bars(pos, 0.8); noise(pos, 7); } else if (d.kind === 'g') { A.slide(pos, true); A.metal(pos); noise(pos, 14); } else { A.door(pos, 'open'); noise(pos, 4); }
      }
      const speed = d.kind === 'g' ? 1 / ((LV.gates[d.gate] && LV.gates[d.gate].slow) || 2.5) : 2.2;
      d.open += clamp(d.target - d.open, -dt * speed, dt * speed);
      if (d.hinge) d.hinge.rotation.y = d.side * d.open * (d.kind === 'q' ? 1.7 : 1.45);
      if (d.slab) d.slab.position.y = d.open * 2.55;
    }
  }

  // ---------- Gegner ----------
  const TYPES = {
    insasse: { walk: 1.05, hunt: 3.3, see: 1, hear: 1, catch: 1.15 },
    blind: { walk: 0.8, hunt: 2.7, see: 0, hear: 1.9, catch: 1.1 },
    lang: { walk: 1.3, hunt: 3.65, see: 1.15, hear: 1.3, catch: 1.4 },
    waerter: { walk: 1.15, hunt: 3.1, see: 1.3, hear: 0.9, catch: 1.2 },
  };
  function makeFoe(type, c, r, i, cfg) {
    const m = makeInmate(type, i * 7 + lvI * 31 + 3); scene.add(m.root); m.root.position.set(G.cx(c), 0, G.cz(r)); m.root.visible = false;
    const f = { m, type, T: TYPES[type], pos: m.root.position, yaw: R(0, TAU), active: false, cfg, home: [c, r], state: 'patrol', path: null, pathT: 0, meter: 0, last: new V3(), lostT: 0, t: 0, stepT: 0, voiceT: R(3, 9), sawHide: false, check: 0, goal: null, speed: 0, i, sleepy: false, light: null };
    if (type === 'waerter') { const sl = new THREE.SpotLight('#ffe8c0', 0, 18, 0.42, 0.6, 1.6); sl.castShadow = false; m.lampPivot.add(sl); sl.position.set(0, 0, 0.16); const tg = new THREE.Object3D(); tg.position.set(0, 0, 4); m.lampPivot.add(tg); sl.target = tg; f.light = sl; }
    return f;
  }
  function activate(f, investigate) {
    if (f.active) return; f.active = true; f.m.root.visible = true; S.woken.add(f.i);
    if (investigate) { f.state = 'investigate'; goTo(f, P.pos.x, P.pos.z); f.meter = 0.35; f.t = 0; }
  }
  function noise(pos, radius) { S.noise.push({ x: pos.x, z: pos.z, r: radius, t: gtime }); }
  function goTo(f, x, z) { f.path = bfs(G.cellOf(f.pos.x, f.pos.z), G.cellOf(x, z)); f.goal = new V3(x, 0, z); }
  function randomGoal(f) { const near = navCells.filter(([c, r]) => Math.abs(c - f.home[0]) + Math.abs(r - f.home[1]) < 22); const pool2 = near.length > 8 ? near : navCells; const [c, r] = pool2[Math.floor(Math.random() * pool2.length)]; goTo(f, G.cx(c), G.cz(r)); }

  function updateFoe(f, dt) {
    const m = f.m, p = f.pos, T = f.T;
    f.t += dt;
    const headPos = new V3(p.x, m.height * 0.93, p.z);
    const toP = new V3(P.pos.x - p.x, 0, P.pos.z - p.z), dist = toP.length();
    if (f.sleepy) { // schläft auf der Pritsche
      m.st.sleep = 1; m.update(dt);
      for (const n of S.noise) { const nd = Math.hypot(n.x - p.x, n.z - p.z); if (nd < n.r * 0.55) wake(f); }
      if (f.sleepy && Math.random() < dt * 0.06 && dist < 12) A.groan(headPos, 0.25, 0.9);
      return;
    }
    // Wahrnehmung
    let vis = 0;
    const fw = new V3(Math.sin(f.yaw), 0, Math.cos(f.yaw)), dirP = toP.clone().normalize();
    if (!P.hidden && mode === 'play' && T.see > 0) {
      let range = (P.lamp ? 20 : S.lit > 0.3 ? 12 : 5.5) * T.see * (P.crouch ? 0.65 : 1);
      if (f.light && dist < 17 && fw.dot(dirP) > 0.88) range = Math.max(range, 17);
      if (dist < range && (fw.dot(dirP) > 0.35 || dist < 2.2) && los(p, P.pos)) vis = 1 - dist / (range + 2);
      if (P.lamp && dist < 14 && headPos.clone().sub(cam.position).normalize().dot(fwdV) > 0.94 && los(p, P.pos)) vis = Math.max(vis, 0.5);
    }
    if (vis > 0) { f.meter = Math.min(1.2, f.meter + dt * (0.35 + vis * 1.0) * (P.crouch ? 0.6 : 1)); f.last.copy(P.pos); }
    else f.meter = Math.max(0, f.meter - dt * 0.12);
    if (!['hunt', 'check', 'alert'].includes(f.state)) for (const n of S.noise) {
      if (n.done && n.done.includes(f)) continue; const nd = Math.hypot(n.x - p.x, n.z - p.z);
      if (nd < n.r * T.hear) { (n.done = n.done || []).push(f); if (T.see === 0 && nd < n.r * T.hear * 0.45 && !P.hidden) { f.last.set(n.x, 0, n.z); f.state = 'alert'; f.t = 0; } else { f.state = 'investigate'; goTo(f, n.x, n.z); f.t = 0; f.meter = Math.max(f.meter, 0.3); } }
    }
    // Blinde hören den Atem im Versteck
    if (P.hidden && !P.holding && T.see === 0 && dist < 3 && Math.random() < dt * 0.6 && f.state !== 'check') { f.state = 'check'; f.t = 0; f.check = 0; goTo(f, P.hidden.outX, P.hidden.outZ); }
    let spd = T.walk, look = null; m.st.anim = 'walk'; m.st.lunge = Math.max(0, m.st.lunge - dt * 2);
    if (f.meter >= 1 && !['hunt', 'check', 'alert'].includes(f.state)) { f.state = 'alert'; f.t = 0; }
    if (f.state === 'alert') {
      spd = 0; look = cam.position;
      if (f.t < dt * 1.5) { f.type === 'lang' ? A.groan(headPos, 1, 0.55) : A.shriek(headPos, f.type === 'waerter' ? 0.6 : 1); S.tension = 1; }
      if (f.t > 0.9) { f.state = 'hunt'; f.t = 0; f.lostT = 0; }
    } else if (f.state === 'patrol') { if (!f.path || !f.path.length) { randomGoal(f); if (Math.random() < 0.3) { f.state = 'idle'; f.t = 0; f.idleT = R(2, 6); } } }
    else if (f.state === 'idle') { spd = 0; m.st.anim = 'search'; if (f.t > f.idleT) f.state = 'patrol'; }
    else if (f.state === 'investigate') { spd = T.walk * 1.35; if (!f.path || !f.path.length) { spd = 0; m.st.anim = 'search'; if (f.t > 7) f.state = 'patrol'; } }
    else if (f.state === 'hunt') {
      spd = T.hunt; look = cam.position;
      if (vis > 0 || (T.see === 0 && dist < 2.5 && !P.hidden)) { f.lostT = 0; if (T.see === 0) f.last.copy(P.pos); } else f.lostT += dt;
      // Blinde jagen nur, solange sie dich hören
      if (T.see === 0) for (const n of S.noise) if (Math.hypot(n.x - p.x, n.z - p.z) < n.r * T.hear) { f.last.set(n.x, 0, n.z); f.lostT = 0; }
      f.pathT -= dt; if (f.pathT <= 0) { f.pathT = 0.4; goTo(f, f.last.x, f.last.z); }
      if (P.hidden && f.sawHide) { f.state = 'check'; f.t = 0; f.check = 0; goTo(f, P.hidden.outX, P.hidden.outZ); }
      else if (f.lostT > (T.see ? 4 : 2.5)) { f.state = 'investigate'; f.t = 0; f.meter = 0.5; goTo(f, f.last.x, f.last.z); }
      if (dist < 2.2) m.st.lunge = Math.min(1, m.st.lunge + dt * 4);
      if (dist < T.catch && !P.hidden && mode === 'play') { die(f); return; }
    } else if (f.state === 'check') {
      spd = T.walk; const hd = P.hidden;
      if (!hd) { f.state = 'hunt'; f.t = 0; f.lostT = 0; }
      else {
        const there = Math.hypot(p.x - hd.outX, p.z - hd.outZ) < 0.7 || (!f.path || !f.path.length);
        look = new V3(hd.x, hd.type === 'bed' ? 0.3 : 1.3, hd.z);
        if (there) {
          spd = 0; m.st.anim = 'search'; f.check += dt;
          if (Math.random() < dt * 0.8) f.type === 'blind' ? A.whisper(headPos, 0.8) : A.breath(headPos, 0.7);
          if (f.check > 1.6 && !P.holding) { found(f); return; }
          if (f.check > 6) { f.state = 'investigate'; f.t = 3; f.meter = 0.4; f.sawHide = false; randomGoal(f); }
        }
      }
    }
    // gelegentlich an einem Versteck lauschen
    if (P.hidden && f.state === 'patrol' && Math.hypot(p.x - P.hidden.outX, p.z - P.hidden.outZ) < 2.5 && Math.random() < dt * 0.35) { f.state = 'check'; f.t = 0; f.check = 0; goTo(f, P.hidden.outX, P.hidden.outZ); }
    // Bewegung
    let moved = 0;
    if (spd > 0 && f.path && f.path.length) {
      const [c, r] = f.path[0], last = f.path.length === 1 && f.goal; const tx = last ? f.goal.x : G.cx(c), tz = last ? f.goal.z : G.cz(r);
      const dx = tx - p.x, dz = tz - p.z, l = Math.hypot(dx, dz);
      if (l < 0.35) f.path.shift();
      else {
        const da = angDiff(Math.atan2(dx, dz), f.yaw); f.yaw += clamp(da, -dt * 5, dt * 5);
        const s = spd * Math.max(0.2, Math.cos(da)); p.x += Math.sin(f.yaw) * s * dt; p.z += Math.cos(f.yaw) * s * dt; moved = s;
      }
    }
    if (look && moved === 0) f.yaw += clamp(angDiff(Math.atan2(look.x - p.x, look.z - p.z), f.yaw), -dt * 4, dt * 4);
    m.root.rotation.y = f.yaw;
    f.speed += (moved - f.speed) * Math.min(1, dt * 8); m.st.speed = f.speed; m.st.look = look; m.st.sleep = 0;
    // Augen leuchten im Lampenlicht
    m.st.glow = P.lamp && dist < 16 && headPos.clone().sub(cam.position).normalize().dot(fwdV) > 0.96 ? 2.5 : 0;
    if (f.light) f.light.intensity = 16;
    m.update(dt);
    // Geräusche
    f.stepT -= dt;
    if (f.speed > 0.3 && f.stepT <= 0) { f.stepT = clamp(0.95 / (f.speed + 0.6), 0.16, 0.55) * (f.type === 'lang' ? 1.3 : 1); const [c, r] = G.cellOf(p.x, p.z); const wet = G.at(c, r) === '~'; if (wet) A.splash(f.speed > 2 ? 0.9 : 0.5, new V3(p.x, 0, p.z)); else A.step(G.style(c, r).surf === 'wood' ? 'wood' : 'tile', f.type === 'lang' ? 1.6 : f.type === 'waerter' ? 1.2 : 0.8, new V3(p.x, 0.1, p.z)); }
    f.voiceT -= dt;
    if (f.voiceT <= 0 && dist < 24) {
      f.voiceT = R(5, 13) * (f.state === 'hunt' ? 0.4 : 1);
      if (f.type === 'insasse') A.groan(headPos, f.state === 'hunt' ? 0.9 : 0.5);
      else if (f.type === 'blind') A.whisper(headPos, 0.7);
      else if (f.type === 'lang') { A.breath(headPos, 1.2, true); if (Math.random() < 0.3) A.groan(headPos, 0.6, 0.5); }
      else A.whisper(headPos, 0.5);
    }
    if (dist < 13) S.tension = Math.max(S.tension, f.state === 'hunt' ? 1 : clamp(1 - dist / 15, 0.25, 0.8));
  }
  function wake(f) {
    if (!f.sleepy) return; f.sleepy = false; f.m.st.sleep = 0; f.state = 'investigate'; f.t = 0; f.meter = 0.4;
    // von der Pritsche aufstehen
    f.pos.set(f.bedOut[0], 0, f.bedOut[1]); goTo(f, P.pos.x, P.pos.z); A.groan(new V3(f.pos.x, 1.5, f.pos.z), 0.8);
  }
  function found(f) {
    if (mode !== 'play') return; const hd = P.hidden;
    if (hd.type === 'locker') { hd.target = 1.7; A.locker(new V3(hd.x, 1, hd.z), true); }
    unhideNow(); P.pos.set(hd.outX * 0.5 + hd.inX * 0.5, 0, hd.outZ * 0.5 + hd.inZ * 0.5); die(f);
  }

  // ---------- Gegenstände ----------
  let M = null;
  const itemMeshes = [];
  function itemMesh(it, x, z, y) {
    const g = new THREE.Group(); g.position.set(x, y, z); L.group.add(g);
    const mk = (geo, mat, px, py, pz, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
    if (it.kind === 'doc') { const t = new THREE.CanvasTexture(docCanvas(DOCS[it.doc])); t.colorSpace = THREE.SRGBColorSpace; const m = mk(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), 0, 0.004, 0); m.rotation.x = -Math.PI / 2; m.rotation.z = R(-0.6, 0.6); }
    else if (it.kind === 'battery') { mk(new THREE.CylinderGeometry(0.017, 0.017, 0.062, 12), new THREE.MeshStandardMaterial({ color: '#b03020', roughness: 0.4, metalness: 0.3 }), 0, 0.017, 0).rotation.z = Math.PI / 2; mk(new THREE.CylinderGeometry(0.017, 0.017, 0.062, 12), new THREE.MeshStandardMaterial({ color: '#2a5aa0', roughness: 0.4, metalness: 0.3 }), 0.01, 0.017, 0.04).rotation.z = Math.PI / 2; }
    else { // Schlüssel
      mk(new THREE.TorusGeometry(0.022, 0.006, 6, 14), M.brass, 0, 0.007, 0).rotation.x = Math.PI / 2; mk(new THREE.BoxGeometry(0.08, 0.008, 0.01), M.brass, 0.06, 0.007, 0); mk(new THREE.BoxGeometry(0.012, 0.008, 0.025), M.brass, 0.09, 0.007, 0.012);
      if (it.label.includes('Bund')) { mk(new THREE.TorusGeometry(0.03, 0.004, 6, 16), M.steel, -0.02, 0.006, 0.02).rotation.x = Math.PI / 2; mk(new THREE.BoxGeometry(0.07, 0.008, 0.01), M.steel, 0.03, 0.006, 0.05); }
      if (it.id === 'sicherung') { g.clear(); mk(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10), new THREE.MeshStandardMaterial({ color: '#c8b890', roughness: 0.5 }), 0, 0.02, 0).rotation.z = Math.PI / 2; for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 10), M.brass, s * 0.045, 0.02, 0).rotation.z = Math.PI / 2; }
      if (it.id === 'kurbel') { g.clear(); mk(new THREE.TorusGeometry(0.14, 0.015, 6, 20), M.rust, 0, 0.016, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) mk(new THREE.BoxGeometry(0.28, 0.015, 0.02), M.rust, 0, 0.016, 0).rotation.y = i * 1.05; }
    }
    // Schimmer, damit man Dinge im Dunkeln findet
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), color: 0xfff0d0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })); gl.scale.setScalar(0.18); gl.position.y = 0.05; g.add(gl);
    itemMeshes.push(gl); return g;
  }
  let glintT = null;
  function glintTex() { if (glintT) return glintT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,240,200,.5)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (glintT = new THREE.CanvasTexture(c)); }
  function smallTable(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); L.group.add(g); const top = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.5), M.wood); top.position.y = 0.76; top.castShadow = top.receiveShadow = true; g.add(top); for (const [lx, lz] of [[-0.27, -0.21], [0.27, -0.21], [-0.27, 0.21], [0.27, 0.21]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.74, 0.035), M.woodD); l.position.set(lx, 0.37, lz); l.castShadow = true; g.add(l); } g.rotation.y = R(-0.4, 0.4); L.solids.push({ x0: x - 0.32, x1: x + 0.32, z0: z - 0.32, z1: z + 0.32 }); }
  function useModel(it, c, r) {
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const wd = dirs.find(([dc, dr]) => G.at(c + dc, r + dr) === '#') || [0, -1];
    const x = G.cx(c) + wd[0] * 0.92, z = G.cz(r) + wd[1] * 0.92, ry = Math.atan2(-wd[0], -wd[1]);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; L.group.add(g);
    const mk = (geo, mat, px, py, pz, sx = 1, sy = 1, sz = 1, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; };
    let moving;
    if (it.model === 'valve') { mk(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 10), M.rust, 0, 1.6, 0.05); mk(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 10), M.pipe, 0, 1.2, 0.25).rotation.x = Math.PI / 2; moving = new THREE.Group(); moving.position.set(0, 1.2, 0.47); g.add(moving); if (S.inv.has('kurbel') || S.used.has(it.id)) addWheel(moving); g.userData.moving = moving; }
    else { mk(new THREE.BoxGeometry(0.5, 0.7, 0.18), M.dark, 0, 1.35, 0.09); mk(new THREE.BoxGeometry(0.42, 0.04, 0.02), new THREE.MeshStandardMaterial({ color: '#600', emissive: new THREE.Color('#ff3010'), emissiveIntensity: 1.5 }), 0, 1.62, 0.19); moving = new THREE.Group(); moving.position.set(0, 1.3, 0.2); g.add(moving); mk(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), M.steel, 0, 0.18, 0, 1, 1, 1, moving); mk(new THREE.SphereGeometry(0.045, 10, 8), M.black, 0, 0.38, 0, 1, 1, 1, moving); moving.rotation.x = S.used.has(it.id) ? 1.2 : -0.6; }
    g.userData.moving = moving;
    return { g, x: x - wd[0] * 0.4, z: z - wd[1] * 0.4, moving };
  }
  function addWheel(moving) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 20), M.rust); moving.add(w); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.025, 0.025), M.rust); s.rotation.z = i * 1.05; moving.add(s); } }
  function setupItems() {
    items = [];
    for (const h of L.hides) {
      if (h.taken) continue;
      const lbl = h.type === 'bed' ? (G.style(...G.cellOf(h.x, h.z)).props === 'chapel' ? 'Unter die Bank kriechen' : 'Unters Bett kriechen') : h.metal ? 'In den Spind' : 'In den Schrank';
      items.push({ pos: new V3(h.type === 'bed' ? (h.x + h.outX) / 2 : h.x - h.wx * 0.3, h.type === 'bed' ? 0.5 : 1.2, h.type === 'bed' ? (h.z + h.outZ) / 2 : h.z - h.wz * 0.3), r: 1.7, label: lbl, use: () => hide(h) });
    }
    for (const d of L.doors) {
      if (d.kind === 'L') items.push({ pos: new V3(d.x, 1.1, d.z), r: 2.0, label: 'Tür', hideWhen: () => !d.locked, use() {
        const lk = LV.locks[d.lock]; if (has(lk.need)) { d.locked = false; S.unlocked.add('L' + d.lock); A.click(new V3(d.x, 1, d.z)); A.door(new V3(d.x, 1, d.z), 'latch'); sub(Array.isArray(lk.need) ? 'Das Schloss gibt nach.' : 'Aufgeschlossen.', 2); inv(); saveGame(); setGoal(); }
        else { A.door(new V3(d.x, 1, d.z), 'locked'); noise(new V3(d.x, 0, d.z), 3); sub(lk.msg, 3.5); setGoal(true); }
      } });
      if (d.kind === 'g') items.push({ pos: new V3(d.x, 1.2, d.z), r: 2.2, label: 'Gittertor', hideWhen: () => has(LV.gates[d.gate].need), use() { A.bars(new V3(d.x, 1, d.z), 1); noise(new V3(d.x, 0, d.z), 6); sub(LV.gates[d.gate].msg, 3.5); setGoal(true); } });
    }
    if (L.exit) items.push({ pos: new V3(L.exit.x, 1.3, L.exit.z), r: 2.0, label: LV.exit.label, use() {
      if (LV.exit.need && !has(LV.exit.need)) { A.door(new V3(L.exit.lx, 1, L.exit.lz), 'locked'); sub(LV.exit.msg, 3.5); setGoal(true); return; }
      nextLevel();
    } });
    for (const k in LV.items) {
      const it = LV.items[k], cell = G.find(k)[0]; if (!cell) continue;
      const [c, r] = cell, x = G.cx(c), z = G.cz(r);
      if (it.kind === 'use') {
        const u = useModel(it, c, r);
        items.push({ pos: new V3(u.x, 1.3, u.z), r: 1.8, label: it.label, hideWhen: () => S.used.has(it.id), use() {
          if (it.need && !has(it.need)) { A.click(new V3(u.x, 1, u.z)); sub(it.msg, 3.5); setGoal(true); return; }
          S.used.add(it.id); if (it.need === 'kurbel' && !u.moving.children.length) addWheel(u.moving);
          (async () => { const g = gen; A.metal(new V3(u.x, 1.3, u.z)); noise(new V3(u.x, 0, u.z), 10); for (let t = 0; t < 1; t += 0.04) { await sleep(0.03); if (g !== gen) return; if (it.model === 'valve') u.moving.rotation.z += 0.25; else u.moving.rotation.x = -0.6 + t * 1.8; } sub(it.done, 4); fire('use:' + k); inv(); saveGame(); setGoal(); })();
        } });
        continue;
      }
      if (S.taken.has(k)) continue;
      let y = 0.78, ix = x + R(-0.15, 0.15), iz = z + R(-0.15, 0.15);
      if (it.on === 'floor') y = 0.01;
      else if (it.on === 'altar') { ix = G.cx(8) + 0.4; iz = G.cz(14) + 0.4; y = 1.03; }
      else smallTable(x, z);
      const g = itemMesh(it, ix, iz, y);
      const ent = { pos: new V3(ix, y + 0.05, iz), r: 1.8, label: it.kind === 'doc' ? 'Lesen: ' + DOCS[it.doc].title : it.kind === 'battery' ? 'Batterie nehmen' : 'Nehmen: ' + it.label, use() {
        S.taken.add(k); g.visible = false; items.splice(items.indexOf(ent), 1);
        if (it.kind === 'doc') { S.docs.add(it.doc); noteRead = k; showDoc(it.doc); showDocs(); }
        else if (it.kind === 'battery') { S.bat = Math.min(1, S.bat + 0.55); A.pickup(); sub('Neue Batterie. Die Lampe hält wieder eine Weile.', 3); }
        else { S.inv.add(it.id); A.pickup(); sub(it.label + ' eingesteckt.', 3); }
        inv(); fire('pickup:' + k); saveGame(); setGoal();
      } };
      items.push(ent);
    }
  }
  function aimItem() {
    let best = null, bs = 0;
    for (const it of items) { if (it.hideWhen && it.hideWhen()) continue; const d = it.pos.clone().sub(cam.position), dist = d.length(); if (dist > (it.r || 1.6)) continue; const c = fwdV.dot(d.normalize()); if (c > 0.82 && c > bs) { bs = c; best = it; } }
    return best;
  }

  // ---------- Verstecken ----------
  const hideBase = h => h.type === 'bed' ? h.lookYaw : Math.atan2(h.wx, h.wz);
  async function hide(h) {
    if (P.hidden || mode !== 'play') return;
    mode = 'hiding'; const g = gen; P.bedT = h.type === 'bed' ? 1 : 0;
    if (h.type === 'locker') { h.target = 1.7; A.locker(new V3(h.x, 1, h.z), true); } else A.step('wood', 0.5);
    for (const f of foes) f.sawHide = f.active && (f.state === 'hunt' || f.state === 'alert' || (f.meter > 0.5 && los(f.pos, P.pos)));
    noise(P.pos, h.type === 'bed' ? 3 : 4);
    const from = P.pos.clone(), y0 = P.yaw, y1 = hideBase(h);
    for (let t = 0; t <= 1.001; t += 0.06) { await sleep(0.016); if (g !== gen) return; P.pos.lerpVectors(from, new V3(h.inX, 0, h.inZ), t); P.yaw = y0 + angDiff(y1, y0) * t; P.pitch *= 0.85; }
    P.hidden = h; P.yaw = y1; P.pitch = 0; P.vel.set(0, 0, 0); P.crouch = false;
    if (h.type === 'locker') { h.target = 0; A.locker(new V3(h.x, 1, h.z), false); q('.hr-slats').style.display = 'block'; } else q('.hr-bed').style.display = 'block';
    q('.hr-breath').style.display = 'block'; P.lampWas = P.lamp; P.lamp = false;
    mode = 'play'; phones('hide');
  }
  function unhideNow() { P.bedT = 0; P.hidden = null; P.holding = false; q('.hr-slats').style.display = 'none'; q('.hr-bed').style.display = 'none'; q('.hr-breath').style.display = 'none'; }
  async function unhide() {
    const h = P.hidden; if (!h || mode !== 'play') return;
    mode = 'hiding'; const g = gen; P.holding = false; P.bedT = 0;
    if (h.type === 'locker') { h.target = 1.7; A.locker(new V3(h.x, 1, h.z), true); } noise(P.pos, 4);
    q('.hr-slats').style.display = 'none'; q('.hr-bed').style.display = 'none'; q('.hr-breath').style.display = 'none';
    for (let t = 0; t <= 1.001; t += 0.07) { await sleep(0.016); if (g !== gen) return; P.pos.lerpVectors(new V3(h.inX, 0, h.inZ), new V3(h.outX, 0, h.outZ), t); }
    P.hidden = null; if (h.type === 'locker') { h.target = 0; A.locker(new V3(h.x, 1, h.z), false); } P.lamp = P.lampWas && S.bat > 0;
    mode = 'play'; phones('play');
  }

  // ---------- Ereignisse ----------
  async function fire(trig) {
    const g = gen;
    LV.enemies.forEach((cfg, i) => { if (cfg.wake === trig) { const f = foes.find(x => x.i === i); if (f) activate(f, trig !== 'start'); } });
    for (let i = 0; i < LV.events.length; i++) {
      const e = LV.events[i]; if (e.on !== trig || S.fired.has(i)) continue; S.fired.add(i);
      (async () => {
        if (e.delay) { await sleep(e.delay); if (g !== gen) return; }
        if (e.blackout) { S.blackout = e.blackout; A.powerDown(); }
        if (e.sting) A.sting(0.8, true);
        if (e.scare) scare(e.scare);
        if (e.alarm) { A.bell ? A.bell(new V3(P.pos.x + 20, 6, P.pos.z), 0.8) : 0; S.shake = 0.3; }
        if (e.water && L.water) S.waterLow = true;
        if (e.wakeAll) for (const f of foes) { if (f.sleepy) setTimeout(() => !closed && g === gen && wake(f), R(300, 4000)); else activate(f, true); }
        if (e.say) await say(e.say, g);
      })();
    }
  }
  function scare(kind) {
    const far = new V3(P.pos.x + R(-12, 12), 1.5, P.pos.z + R(-12, 12));
    if (kind === 'door') A.door(far, 'slam');
    else if (kind === 'shriek') A.shriek(far, 0.7);
    else if (kind === 'steps') { for (let i = 0; i < 8; i++) setTimeout(() => !closed && A.step('wood', 1.4, new V3(P.pos.x + 2 - i * 0.6, 3.2, P.pos.z + 1)), i * 480); }
    else if (kind === 'lang') { A.groan(far, 1, 0.5); for (let i = 0; i < 4; i++) setTimeout(() => !closed && A.step('wood', 2, far), 600 + i * 700); }
    else A.whisper(new V3(P.pos.x + 1, 1.6, P.pos.z), 0.6);
    S.tension = Math.max(S.tension, 0.75);
  }

  // ---------- Fortschritt ----------
  function saveGame(atStart) {
    store.set(SAVE, { lv: lvI, inv: [...S.inv], docsAll: [...S.docs], used: [...S.used], taken: [...S.taken], unlocked: [...S.unlocked], fired: [...S.fired], woken: [...S.woken], bat: S.bat, playT: S.playT, lvT: S.lvT, waterLow: S.waterLow,
      pos: atStart || P.hidden ? null : [P.pos.x, P.pos.z, P.yaw] });
  }
  async function nextLevel() {
    if (mode !== 'play') return; mode = 'trans'; const g = gen;
    A.door(new V3(L.exit.lx, 1, L.exit.lz), 'open'); S.fadeTarget = 1; S.fadeSpeed = 0.9;
    await sleep(1.4); if (g !== gen) return;
    if (LV.exit.end) { ending(); return; }
    const docs = [...S.docs];
    lvI++; S.inv = new Set(); S.used = new Set(); S.taken = new Set(); S.unlocked = new Set(); S.fired = new Set(); S.woken = new Set(); S.lvT = 0; S.waterLow = false;
    S.docs = new Set(docs);
    saveGame(true);
    start(store.get(SAVE, null), false, true);
  }
  // Ambiente: Geräusche ohne Gefahr
  function ambient(dt) {
    S.ambT -= dt; if (S.ambT > 0) return; S.ambT = R(8, 24);
    if (Math.random() < 0.12 && S.blackout <= 0) { S.blackout = R(2, 5); A.powerDown(); S.tension = Math.max(S.tension, 0.6); return; }
    const pick = Math.floor(Math.random() * 7), far = new V3(P.pos.x + R(-18, 18), 1.4, P.pos.z + R(-18, 18));
    if (pick === 0) A.groan(far, 0.3, R(0.7, 1.2));
    else if (pick === 1) A.door(far, Math.random() < 0.5 ? 'bang' : 'creak');
    else if (pick === 2) { for (const f of L.fixtures) if (f.d2 < 150) f.dip = R(0.2, 1.4); A.spark(new V3(P.pos.x, 2.8, P.pos.z)); }
    else if (pick === 3 && S.tension < 0.5) A.whisper(new V3(P.pos.x + R(-1.5, 1.5), 1.7, P.pos.z + R(-1.5, 1.5)), 0.35);
    else if (pick === 4) { for (let i = 0; i < 5; i++) setTimeout(() => !closed && A.step('wood', 0.6, far), i * 520); }
    else if (pick === 5) A.shriek(new V3(P.pos.x + R(-30, 30), 3, P.pos.z + R(-30, 30)), 0.2);
    else A.rumble(0.3);
  }
  async function intro(g) {
    mode = 'intro'; S.fade = 1; S.fadeTarget = 1; phones('menu');
    for (const l of INTRO) {
      menu('<div class="hr-intro" style="opacity:0">' + l + '</div>'); await sleep(0.1); if (g !== gen) return;
      const el = q('.hr-intro'); el.style.opacity = 1;
      await sleep(4.6); if (g !== gen) return; el.style.opacity = 0; await sleep(1.3); if (g !== gen) return;
    }
    hideMenu(); A.door(new V3(P.pos.x, 1.2, P.pos.z + 2), 'slam'); S.shake = 0.4;
  }

  // ---------- Tod ----------
  async function die(f) {
    if (mode !== 'play') return; mode = 'dying'; const g = gen; const m = f.m;
    if (P.hidden) unhideNow();
    const dir = f.pos.clone().sub(P.pos); dir.y = 0; if (dir.length() < 0.01) dir.set(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)); dir.normalize();
    P.yawTarget = P.yaw + angDiff(Math.atan2(-dir.x, -dir.z), P.yaw);
    f.pos.copy(P.pos).addScaledVector(dir, 0.75); f.yaw = Math.atan2(-dir.x, -dir.z); m.root.rotation.y = f.yaw;
    m.st.look = cam.position; m.st.lunge = 1; m.st.speed = 0; m.st.anim = 'walk'; m.st.glow = 2;
    const camY = 1.62 - P.eyeK * 0.68; P.pitchTarget = Math.atan2(m.height * 0.92 - camY, 0.75);
    f.type === 'lang' ? A.groan(null, 1.4, 0.5) : A.shriek(null, 1.2); A.sting(1); S.shake = 1; S.red = 0.5; S.tension = 1; P.lamp = S.bat > 0;
    await sleep(1.0); if (g !== gen) return;
    S.fade = 1; S.fadeTarget = 1; A.duck(0, 0.02);
    await sleep(1.5); if (g !== gen) return;
    A.duck(1, 1); S.red = 0; S.shake = 0; P.yawTarget = P.pitchTarget = null;
    mode = 'dead'; phones('menu');
    const lines = { insasse: ['Er hat dich gehört, lange bevor du ihn gesehen hast.', 'Zu laut, zu nah.', 'In St. Aurel rennt man nicht.'], blind: ['Ein Schritt ins Wasser war einer zu viel.', 'Er sieht nichts. Er braucht es nicht.'], lang: ['Anton Keil hat dich gefunden.', 'Er war die ganze Zeit hinter dir.'], waerter: ['Der Lichtkegel hat dich erwischt.', 'Die Nachtwache macht keine Ausnahmen.'] }[f.type];
    menu(`<h1 style="font-size:clamp(40px,6vw,90px);letter-spacing:.2em">GEFASST</h1><h2>${lines[Math.floor(Math.random() * lines.length)]}</h2>
      <button class="b hv" data-a="retry">Letzten Stand laden</button><button class="b hv" data-a="title">Hauptmenü</button>`);
  }
  async function ending() {
    mode = 'end'; const g = gen; const docs = S.docs.size, mins = Math.round(S.playT / 60);
    store.set(SAVE, null); store.set('hr4-done', 1); phones('menu');
    for (const l of OUTRO) { menu('<div class="hr-intro" style="opacity:0">' + l + '</div>'); await sleep(0.1); if (g !== gen) return; q('.hr-intro').style.opacity = 1; await sleep(5); if (g !== gen) return; q('.hr-intro').style.opacity = 0; await sleep(1.3); if (g !== gen) return; }
    menu(`<h1>ST. AUREL</h1><h2>Ende</h2><p>Akten gefunden: ${docs} von ${DOC_COUNT} · Spielzeit: ${mins} Minuten<br><br>Alles in diesem Kanal entsteht zur Laufzeit: Räume, Texturen, Figuren und Klänge.</p><button class="b hv" data-a="title">Hauptmenü</button>`);
  }

  // ---------- Ebene laden ----------
  const loops = [];
  function loadLevel(i, sv) {
    gen++; waits = [];
    if (L) { scene.remove(L.group); L.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    for (const f of foes) scene.remove(f.m.root); foes.length = 0;
    for (const l of loops) l.stop(); loops.length = 0;
    if (rain) { scene.remove(rain); rain = null; }
    lvI = i; LV = LEVELS[i]; M = propMats(); itemMeshes.length = 0;
    L = buildLevel(LV, i); G = L.G; scene.add(L.group);
    doorMap.clear(); for (const d of L.doors) doorMap.set(d.r * 1000 + d.c, d);
    navCells = []; for (let r = 0; r < G.H; r++) for (let c = 0; c < G.W; c++) { const ch = G.at(c, r); if ('corwhtvzb~'.includes(ch) && !L.navBlock.has(r * G.W + c)) navCells.push([c, r]); }
    scene.fog.color.setHex(LV.fog[0]); scene.fog.color.multiplyScalar(0.6); scene.fog.density = LV.fog[1] * 1.3; scene.background.setHex(LV.rain ? 0x070a10 : 0x000000);
    post.comp.uniforms.tint.value.set(...LV.tint);
    moon.intensity = LV.rain ? 0.45 : 0; hemi.intensity = LV.rain ? 0.07 : 0.035;
    if (LV.rain) { const yard = L.rooms.find(rm => rm.st.ceil === 'sky'); if (yard) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [c, r] of yard.cells) { x0 = Math.min(x0, c * CELL); x1 = Math.max(x1, c * CELL + CELL); z0 = Math.min(z0, r * CELL); z1 = Math.max(z1, r * CELL + CELL); } rain = makeRain(5000, { x0, x1, z0, z1, h: 7 }); scene.add(rain); S.yard = { x0, x1, z0, z1 }; loops.push(A.loop('rainfall', new V3((x0 + x1) / 2, 2, (z0 + z1) / 2))); } } else S.yard = null;
    // Zustand
    sv = sv || {};
    S.inv = new Set(sv.inv || []); S.used = new Set(sv.used || []); S.taken = new Set(sv.taken || []); S.unlocked = new Set(sv.unlocked || []); S.fired = new Set(sv.fired || []); S.woken = new Set(sv.woken || []);
    S.docs = new Set(sv.docsAll || []); S.bat = sv.bat != null ? sv.bat : 1; S.playT = sv.playT || 0; S.lvT = sv.lvT || 0; S.waterLow = !!sv.waterLow;
    S.noise = []; S.tension = 0.15; S.red = 0; S.blackout = 0; S.ambT = 20;
    for (const d of L.doors) if (d.kind === 'L' && S.unlocked.has('L' + d.lock)) d.locked = false;
    if (L.water) L.water.position.y = S.waterLow ? -0.4 : -0.16;
    // Gegner
    const spawns = G.find('e');
    LV.enemies.forEach((cfg, i2) => { const sp = spawns[i2] || spawns[0]; const f = makeFoe(cfg.type, sp[0], sp[1], i2, cfg); foes.push(f); });
    if (LV.sleepers) {
      const beds = L.hides.filter(h => h.type === 'bed' && G.zoneOf(...G.cellOf(h.x, h.z)) === 'z');
      const step = Math.max(1, Math.floor(beds.length / LV.sleepers));
      for (let k = 0; k < LV.sleepers && k * step < beds.length; k++) {
        const h = beds[k * step + 1] || beds[k * step]; h.taken = true;
        const f = makeFoe('insasse', ...G.cellOf(h.x, h.z), 100 + k, { wake: 'never' });
        f.sleepy = true; f.active = true; f.m.root.visible = true; f.pos.set(h.x, 0, h.z); f.yaw = h.ry; f.m.root.rotation.y = f.yaw; f.bedOut = [h.outX, h.outZ]; f.home = G.cellOf(h.x, h.z);
        foes.push(f);
      }
    }
    for (const f of foes) if (S.woken.has(f.i)) { f.active = true; f.m.root.visible = true; f.sleepy = false; }
    // Spieler
    const [sc, sr] = G.find('S')[0]; let yaw = 0;
    { const dirs = [[0, -1, 0], [1, 0, -Math.PI / 2], [0, 1, Math.PI], [-1, 0, Math.PI / 2]]; for (const [dc, dr, y] of dirs) if (G.pass(G.at(sc + dc, sr + dr))) { yaw = y; break; } }
    const pos = sv.pos || [G.cx(sc), G.cz(sr), yaw];
    P.pos.set(pos[0], 0, pos[1]); P.yaw = pos[2]; P.pitch = 0; P.vel.set(0, 0, 0); P.hidden = null; P.holding = false; P.breath = 1; P.crouch = false; P.lamp = S.bat > 0; P.heavy = 0; P.stamina = 1; P.floorY = 0;
    unhideNow(); q('.hr-note').style.display = 'none'; note = null; noteRead = null;
    // Gegner vom Startpunkt fernhalten
    for (const f of foes) if (!f.sleepy && f.active && f.pos.distanceTo(P.pos) < 12) { const far = navCells.filter(([c, r]) => Math.hypot(G.cx(c) - P.pos.x, G.cz(r) - P.pos.z) > 18); if (far.length) { const [c, r] = far[Math.floor(Math.random() * far.length)]; f.pos.set(G.cx(c), 0, G.cz(r)); } }
    // Dauerklänge
    if (LV.water) { for (const [c, r] of G.find('~').filter((_, k) => k % 24 === 0)) loops.push(A.loop('water', new V3(G.cx(c), -0.2, G.cz(r)))); }
    for (const f of L.fixtures.filter(f => f.kind === 'tube').slice(0, 6)) loops.push(A.loop('buzz', new V3(f.x, f.y, f.z)));
    if (flies) { scene.remove(flies); flies.geometry.dispose(); flies = null; }
    { const bodies = L.bodiesAt.filter(b => b[2] !== 'float'), n = 22, pos = new Float32Array(bodies.length * n * 3), sd = new Float32Array(bodies.length * n);
      bodies.forEach((b, i) => { for (let k = 0; k < n; k++) { const o = (i * n + k); pos.set([b[0], (b[3] || 0) + 0.25, b[1]], o * 3); sd[o] = Math.random() * 100; } if (i < 6) loops.push(A.loop('flies', new V3(b[0], 0.4, b[1]))); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 1));
      flies = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
        vertexShader: 'attribute float sd; uniform float t; void main(){ vec3 p=position; float a=t*(2.+fract(sd)*3.)+sd; p+=vec3(sin(a)*.5+sin(a*2.7+sd)*.2, .25+sin(a*1.7)*.25+fract(sd*7.)*.4, cos(a*1.1)*.5+cos(a*3.1)*.15); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.5,9./-mv.z); }',
        fragmentShader: 'void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(.02,.02,.015,.9); }' }));
      flies.frustumCulled = false; scene.add(flies); }
    setupItems(); inv(); lastGoal = '';
  }
  async function start(sv, fresh, transition) {
    const lv = sv ? sv.lv || 0 : 0;
    loadLevel(lv, sv); hideMenu(); const g = gen;
    if (fresh) { await intro(g); if (g !== gen) return; }
    mode = 'play'; phones('play'); S.fade = 1; S.fadeTarget = 0; S.fadeSpeed = 0.4;
    if (!sv || !sv.pos) { chapter(lvI + 1, LV.chap); if (!S.fired.size) { await sleep(2.5); if (g !== gen) return; fire('start'); } }
    else { for (const f of foes) if (f.cfg.wake === 'start') activate(f, false); }
    setTimeout(() => !closed && g === gen && setGoal(true), 5000);
    if (!Sound.running) sub('Kein Ton? Einmal auf den Bildschirm tippen.', 5);
  }

  // ---------- Menüs ----------
  function menu(html) { const m = q('.hr-menu'); m.innerHTML = html; m.style.display = 'flex'; m.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => act(b.dataset.a))); }
  function hideMenu() { q('.hr-menu').style.display = 'none'; }
  function act(a) {
    if (a === 'new') { store.set(SAVE, null); start(null, true); }
    else if (a === 'cont' || a === 'retry') { const sv = store.get(SAVE, null); start(sv, !sv); }
    else if (a === 'title') title();
    else if (a === 'back') K.closeChannel();
  }
  function title() {
    loadLevel(0, null); mode = 'title'; phones('menu'); S.fade = 1; S.fadeTarget = 0; S.fadeSpeed = 0.4;
    for (const f of foes) f.m.root.visible = false;
    P.pos.set(G.cx(19.5), 0, G.cz(4.2)); P.yaw = 0; P.pitch = 0.08; P.lamp = true;
    const sv = store.get(SAVE, null);
    menu(`<h1>ST. AUREL</h1><h2>Heilanstalt, Oktober 1987</h2>
      <button class="b hv" data-a="new">Neues Spiel</button>${sv ? `<button class="b hv" data-a="cont">Fortsetzen (${LEVELS[sv.lv || 0].name})</button>` : ''}<button class="b hv" data-a="back">Zurück zum Menü</button>
      <p>Eine Pflegerin hat dir geschrieben. Jetzt bist du in der Anstalt, und die Patienten sind frei. Keine Waffen: nur eine Taschenlampe, Verstecke und Stille. Sammle die Akten, finde den Weg nach draußen.<br><br>
      Handy quer halten: linker Stick laufen (ganz nach vorn = rennen), rechter Stick umsehen. Laptop: W A S D, Maus (Klick zum Festhalten), E Benutzen (im Versteck halten: Luft anhalten), F Lampe, Umschalt Rennen, C Ducken, Q Versteck verlassen.<br>Kopfhörer empfohlen.</p>`);
    if (!Sound.running) sub('Kein Ton? Einmal auf den Bildschirm tippen.', 6);
  }

  // ---------- Eingabe ----------
  const keyMap = { KeyW: 'f', KeyS: 'b', KeyA: 'l', KeyD: 'r', ShiftLeft: 'run', ShiftRight: 'run' };
  const kd = e => {
    if (closed || paused) return;
    if (keyMap[e.code]) IN.keys[keyMap[e.code]] = true;
    if (e.repeat) return;
    if (e.code === 'KeyE') button('USE', true);
    if (e.code === 'KeyF') button('LAMP', true); if (e.code === 'KeyC' || e.code === 'ControlLeft') button('CROUCH', true); if (e.code === 'KeyQ') button('EXIT', true);
  };
  const ku = e => { if (keyMap[e.code]) IN.keys[keyMap[e.code]] = false; if (e.code === 'KeyE') button('USE', false); };
  const mm = e => { if (document.pointerLockElement === canvas && mode === 'play') look(e.movementX * 0.0022, e.movementY * 0.0022); };
  canvas.addEventListener('click', () => { if (mode === 'play' && canvas.requestPointerLock) try { canvas.requestPointerLock(); } catch (e) {} });
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('mousemove', mm);
  function look(dx, dy) {
    if (note) return;
    P.yaw -= dx; P.pitch = clamp(P.pitch - dy, -1.3, 1.3);
    if (P.hidden) { const base = hideBase(P.hidden); const d = angDiff(P.yaw, base); P.yaw = base + clamp(d, -0.7, 0.7); P.pitch = clamp(P.pitch, P.hidden.type === 'bed' ? -0.15 : -0.4, P.hidden.type === 'bed' ? 0.12 : 0.3); }
  }
  function button(name, down) {
    if (mode !== 'play') return false;
    if (P.hidden) {
      if (name === 'USE' || name === 'A') { P.holding = down && P.breath > 0.02; return true; }
      if (down && (name === 'EXIT' || name === 'B' || name === 'CROUCH')) { unhide(); return true; }
      return true;
    }
    if (name === 'RUN') { P.run = down; return true; }
    if (['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(name)) { IN.keys[{ UP: 'f', DOWN: 'b', LEFT: 'l', RIGHT: 'r' }[name]] = down; return true; }
    if (!down) return true;
    if (note) { if (name === 'A' || name === 'B' || name === 'USE') hideNote(); return true; }
    if (name === 'LAMP') { if (S.bat <= 0) { sub('Die Batterie ist leer.', 2); A.lampClick(); return true; } P.lamp = !P.lamp; A.lampClick(); return true; }
    if (name === 'CROUCH') { P.crouch = !P.crouch; return true; }
    if (name === 'USE' || name === 'A') { const it = aimItem(); if (it) it.use(); return true; }
    if (name === 'B' || name === 'EXIT') return true;
    return false;
  }

  // ---------- Funken ----------
  function makeSparks(n) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), life = new Float32Array(n), vel = new Float32Array(n * 3);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('life', new THREE.BufferAttribute(life, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {},
      vertexShader: 'attribute float life; varying float vL; void main(){ vL=life; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=16./max(-mv.z,.1); }',
      fragmentShader: 'varying float vL; void main(){ float d=length(gl_PointCoord-.5); if(d>.5||vL<=0.) discard; gl_FragColor=vec4(vec3(1.,.75,.4)*3.*vL*(1.-d*2.),1.); }' });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; return { pts, pos, life, vel, n, i: 0, g };
  }
  function emit(ps, x, y, z, vx, vy, vz) { const i = ps.i; ps.i = (ps.i + 1) % ps.n; ps.pos.set([x, y, z], i * 3); ps.vel.set([vx, vy, vz], i * 3); ps.life[i] = 1; }
  function stepSparks(ps, dt) { for (let i = 0; i < ps.n; i++) { if (ps.life[i] <= 0) continue; ps.life[i] -= dt * 1.6; ps.vel[i * 3 + 1] -= 9.8 * dt; for (let k = 0; k < 3; k++) ps.pos[i * 3 + k] += ps.vel[i * 3 + k] * dt; if (ps.pos[i * 3 + 1] < 0.02) { ps.pos[i * 3 + 1] = 0.02; ps.vel[i * 3 + 1] *= -0.3; } } ps.g.attributes.position.needsUpdate = true; ps.g.attributes.life.needsUpdate = true; }

  // ---------- Tick ----------
  const tmp = new V3(), right = new V3();
  function checkEnter() {
    for (let i = 0; i < LV.events.length; i++) {
      const e = LV.events[i]; if (S.fired.has(i)) continue;
      if (e.on.startsWith('enter:')) { const [c0, r0, c1, r1] = e.on.slice(6).split(',').map(Number); const [c, r] = G.cellOf(P.pos.x, P.pos.z); if (c >= c0 && c <= c1 && r >= r0 && r <= r1) fire(e.on); }
      else if (e.on.startsWith('time:') && S.lvT >= +e.on.slice(5)) fire(e.on);
    }
  }
  function update(dt) {
    gtime += dt;
    for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.g !== gen) { waits.splice(i, 1); continue; } if ((w.end != null && gtime >= w.end) || (w.fn && w.fn())) { waits.splice(i, 1); w.res(); } }
    S.noise = S.noise.filter(n => gtime - n.t < 0.25);
    const playing = mode === 'play' && !note && !P.hidden;
    if (mode === 'play') { S.lvT += dt; S.playT += dt; checkEnter(); }
    // Bewegung
    if (performance.now() - IN.mvT > 260) { IN.mx = 0; IN.my = 0; }
    if (performance.now() - IN.lkT > 260) { IN.lx = 0; IN.ly = 0; }
    if ((IN.lx || IN.ly) && mode === 'play') { const cv = v => Math.sign(v) * Math.pow(Math.abs(v), 1.6); look(cv(IN.lx) * 2.6 * dt, cv(IN.ly) * 1.7 * dt); }
    let mx = IN.mx + (IN.keys.r ? 1 : 0) - (IN.keys.l ? 1 : 0), my = IN.my + (IN.keys.b ? 1 : 0) - (IN.keys.f ? 1 : 0);
    const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
    if (!playing) mx = my = 0;
    const [pc, pr] = G.cellOf(P.pos.x, P.pos.z), inWater = G.at(pc, pr) === '~';
    const stickM = Math.hypot(IN.mx, IN.my), keyMove = IN.keys.f || IN.keys.b || IN.keys.l || IN.keys.r;
    const running = ((P.run || IN.keys.run) || (stickM > 0.92 && IN.my < -0.6)) && P.stamina > 0.05 && my < -0.3 && !P.crouch;
    const walkK = keyMove ? 1 : clamp(stickM / 0.85, 0, 1);
    if (running) { P.stamina = Math.max(0, P.stamina - dt / 6.5); P.heavy = Math.min(1, P.heavy + dt / 4); } else { P.stamina = Math.min(1, P.stamina + dt / (ml > 0.1 ? 10 : 5)); P.heavy = Math.max(0, P.heavy - dt / 8); }
    const speed = (P.crouch ? 0.85 : running ? 4.0 : 1.6) * (running ? 1 : walkK) * (inWater ? (S.waterLow ? 0.8 : 0.6) : 1);
    if (ml > 0.01) { mx /= ml; my /= ml; }
    const fw = new V3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)); right.set(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
    tmp.set(0, 0, 0).addScaledVector(fw, -my * speed).addScaledVector(right, mx * speed);
    P.vel.lerp(tmp, Math.min(1, dt * 7));
    if (!P.hidden && mode !== 'hiding' && mode !== 'dying' && mode !== 'title') { P.pos.addScaledVector(P.vel, dt); collide(P.pos); }
    const sp = playing ? Math.hypot(P.vel.x, P.vel.z) : 0; P.moving = sp;
    P.floorY += ((inWater ? (S.waterLow ? -0.5 : -0.5) : 0) - P.floorY) * Math.min(1, dt * 6);
    P.eyeK += ((P.crouch ? 1 : 0) - P.eyeK) * Math.min(1, dt * 7);
    P.bob += dt * sp * (running ? 2.0 : 2.6);
    P.bobK += ((running || !playing ? 0 : Math.min(1, sp)) - P.bobK) * Math.min(1, dt * 4);
    let eye = 1.62 - P.eyeK * 0.68 + Math.sin(P.bob * 2) * 0.012 * P.bobK + P.floorY;
    P.bedK += (P.bedT - P.bedK) * Math.min(1, dt * 5); eye = eye * (1 - P.bedK) + 0.3 * P.bedK;
    if (mode === 'dying' && P.yawTarget != null) { P.yaw += angDiff(P.yawTarget, P.yaw) * Math.min(1, dt * 20); P.pitch += (P.pitchTarget - P.pitch) * Math.min(1, dt * 10); }
    if (mode === 'title') { P.yaw = Math.sin(gtime * 0.07) * 0.3; P.pitch = 0.08 + Math.sin(gtime * 0.1) * 0.04; }
    const breathe = Math.sin(gtime * (1.2 + S.fear)) * (0.003 + S.fear * 0.003) * (P.holding ? 0.1 : 1) * (running ? 0 : 1);
    cam.position.set(P.pos.x, eye + breathe, P.pos.z);
    cam.rotation.set(P.pitch + breathe * 0.4, P.yaw, S.shake && mode !== 'play' ? (Math.random() - 0.5) * S.shake * 0.04 : 0);
    cam.updateMatrixWorld(); cam.getWorldDirection(fwdV);
    // Schritte und Lärm
    const stepPh = Math.floor(P.bob / Math.PI);
    if (stepPh !== P.lastStep && sp > 0.3) {
      P.lastStep = stepPh; const surf = G.style(pc, pr).surf, vol = P.crouch ? 0.3 : running ? 1.3 : 0.7;
      if (inWater) { A.splash(vol); noise(P.pos, (P.crouch ? 3 : running ? 16 : 8) * (S.waterLow ? 0.7 : 1)); }
      else { A.step(surf === 'gravel' ? 'wet' : surf, vol); noise(P.pos, P.crouch ? 1.5 : running ? 14 : sp > 1 ? 5 : 2.5); }
    }
    // Atem im Versteck
    if (P.hidden) {
      if (P.holding) { P.breath -= dt / 7; if (P.breath <= 0) { P.breath = 0; P.holding = false; A.gasp(); noise(P.pos, 6); } }
      else { P.breath = Math.min(1, P.breath + dt / 4); if (Math.random() < dt * 0.5) { A.breathe(0.6 + P.heavy); noise(P.pos, 1.8 + P.heavy * 2); } }
      q('.hr-breath i').style.width = (P.breath * 100) + '%';
    }
    // Taschenlampe und Batterie
    if (P.lamp && mode === 'play') { S.bat = Math.max(0, S.bat - dt / 380); if (S.bat <= 0) { P.lamp = false; A.lampClick(); sub('Die Batterie ist leer. Ich brauche eine neue.', 3.5); } if (Math.random() < dt) inv(); }
    P.lampDir.lerp(fwdV, Math.min(1, dt * 11)).normalize();
    const camRight = new V3(1, 0, 0).applyQuaternion(cam.quaternion), camUp = new V3(0, 1, 0).applyQuaternion(cam.quaternion);
    flash.position.copy(cam.position).addScaledVector(camRight, 0.16).addScaledVector(camUp, -0.17).addScaledVector(fwdV, 0.1);
    flash.target.position.copy(flash.position).addScaledVector(P.lampDir, 6); flash.target.updateMatrixWorld();
    let lampI = P.lamp ? 20 * (0.55 + 0.45 * Math.min(1, S.bat * 4)) : 0;
    if (P.lamp && (S.tension > 0.85 || S.bat < 0.12) && Math.random() < 0.06) lampI *= Math.random() * 0.3;
    flash.intensity += (lampI - flash.intensity) * Math.min(1, dt * 30); flash.map = M.cookie;
    beam.position.copy(flash.position); beam.lookAt(flash.target.position); beam.material.uniforms.k.value = flash.intensity / 20; beam.material.uniforms.t.value = gtime;

    updateLights(dt); updateDoors(dt);
    for (const h of L.hides) if (h.hinge) { h.open += (h.target - h.open) * Math.min(1, dt * 10); h.hinge.rotation.y = -h.open; }
    for (const f of L.fixtures) if (f.fate <= 1 && f.d2 < 100 && Math.random() < dt * 0.05 && f.kind === 'tube') { for (let i = 0; i < 12; i++) emit(sparkPts, f.x, f.y, f.z, R(-1, 1), R(-0.5, 1), R(-1, 1)); A.spark(new V3(f.x, f.y, f.z)); f.flashT = 0.08; }
    stepSparks(sparkPts, dt);
    for (const dr of L.drips) if (Math.random() < dt * 0.5 && Math.hypot(dr.x - P.pos.x, dr.z - P.pos.z) < 10) A.drip(new V3(dr.x, 0.1, dr.z));
    if (L.water) { M.water.normalMap.offset.x += dt * 0.02; M.water.normalMap.offset.y += dt * 0.013; const ty = S.waterLow ? -0.4 : -0.16; L.water.position.y += (ty - L.water.position.y) * Math.min(1, dt * 0.3); }
    if (flies) flies.material.uniforms.t.value = gtime;
    for (const g of itemMeshes) g.material.opacity = 0.25 + Math.sin(gtime * 2.4 + g.id) * 0.2;
    const du = dust.material.uniforms; du.t.value = gtime; du.cen.value.copy(cam.position); du.lp.value.copy(flash.position); du.ld.value.copy(P.lampDir); du.lon.value = flash.intensity / 20; du.size.value = 7 * renderer.domElement.height / 900;
    // Hof: Regen und Gewitter
    if (rain) {
      const u = rain.material.uniforms; u.t.value = gtime; u.lp.value.copy(flash.position); u.ld.value.copy(P.lampDir); u.lon.value = flash.intensity / 20;
      const y = S.yard, out = P.pos.x > y.x0 && P.pos.x < y.x1 && P.pos.z > y.z0 && P.pos.z < y.z1;
      S.rainK += ((out ? 1 : 0.3) - S.rainK) * Math.min(1, dt * 2);
      S.thunderT -= dt; if (S.thunderT <= 0) { S.thunderT = R(20, 45); S.flashK = 1; A.thunder(R(0.5, 2), R(0.6, 1)); }
      S.flashK = Math.max(0, S.flashK - dt * 2.5); u.flash.value = S.flashK; moon.intensity = 0.45 + S.flashK * 3 * (Math.random() < 0.5 ? 1 : 0.3); hemi.intensity = 0.06 + S.flashK * 0.4;
    }

    // Gegner
    if (mode === 'play' || mode === 'hiding') { for (const f of foes) if (f.active) updateFoe(f, dt); }
    else if (mode === 'dying') for (const f of foes) { f.m.update(dt); }
    for (const f of foes) if (f.light) f.light.intensity = f.active && !f.sleepy ? 16 : 0;
    if (mode === 'play') ambient(dt);
    if (S.blackout > 0) S.blackout -= dt;

    // Stimmung
    if (mode === 'play') S.tension = Math.max(0.28 + lvI * 0.035, S.tension - dt * 0.05);
    S.fear += ((mode === 'play' || mode === 'dying' || mode === 'hiding' ? S.tension : 0.2) - S.fear) * Math.min(1, dt * 1.5);
    S.shake = Math.max(0, S.shake - dt * 1.4);
    A.mood(S.fear, LV.rain ? S.rainK : 0, true, S.rainK > 0.6 ? 0 : 1);
    A.heartbeat(60 + S.fear * 70 + (P.holding ? 20 : 0), (S.fear > 0.5 ? (S.fear - 0.5) * 1.6 : 0) + (P.holding ? 0.4 : 0));
    A.listener(cam.position, fwdV, camUp);
    A.tick(dt);
    S.fade += clamp(S.fadeTarget - S.fade, -dt * S.fadeSpeed, dt * S.fadeSpeed);
    const u = post.comp.uniforms; u.time.value = gtime; u.fear.value = S.fear; u.fade.value = S.fade; u.red.value = S.red; u.shake.value = S.shake;
    // Hinweise
    const it = playing ? aimItem() : null;
    const hint = P.hidden && mode === 'play' ? (foes.some(f => f.state === 'check') ? 'Benutzen halten: Luft anhalten!' : 'Benutzen halten: Luft anhalten · Raus: Taste „Raus“ (Q)') : it ? 'A  ' + it.label : '';
    q('.hr-hint').textContent = hint; q('.hr-hint').style.opacity = hint ? 0.9 : 0; q('.hr-dot').style.opacity = playing ? (it ? 0.8 : 0.25) : 0;
    q('.hr-bat').style.opacity = mode === 'play' ? 0.75 : 0;
  }

  // ---------- Laden ----------
  setTimeout(() => {
    if (closed) return;
    try {
      A = makeAudio();
      dust = makeDust(700); scene.add(dust);
      sparkPts = makeSparks(300); scene.add(sparkPts.pts);
      resize(); title();
      window.__hr = { saveGame, get t() { return gtime; }, P, S, foes, start, die, get mode() { return mode; }, cam, scene, renderer, items: () => items, button, get L() { return L; }, get lv() { return lvI; }, aim: () => { const a = aimItem(); return a ? a.label : null; }, hide, unhide, loadLevel, fire, nextLevel, activate };
    } catch (e) { console.error(e); q('.hr-menu').innerHTML = '<h2>Fehler beim Laden: ' + e.message + '</h2>'; }
  }, 50);

  return {
    onFrame(dt) { if (closed || !A || !L || paused) return; dt = Math.min(dt, 0.05); update(dt); post.render(); },
    onButton(name, down) {
      if (mode === 'play') return button(name, down);
      if (name === 'B' && (mode === 'hiding' || mode === 'dying' || mode === 'load' || mode === 'intro' || mode === 'trans')) return true;
      return false;
    },
    onData(d) {
      if (d.t === 'mv') { IN.mx = d.x; IN.my = d.y; IN.mvT = performance.now(); return true; }
      if (d.t === 'lk2') { IN.lx = d.x; IN.ly = d.y; IN.lkT = performance.now(); return true; }
      if (d.t === 'lk') { if (mode === 'play') look(d.x * Math.PI / 180 * 1.25, d.y * Math.PI / 180 * 1.25); return true; }
      if (d.t === 'm' && mode === 'play') return true;
      return false;
    },
    onPause(p) { paused = p; if (A) A.duck(p ? 0.1 : 1); if (p && document.exitPointerLock) try { document.exitPointerLock(); } catch (e) {} },
    onRemotes() { if (mode === 'play') phones(P.hidden ? 'hide' : 'play'); },
    close() {
      closed = true; gen++;
      removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('mousemove', mm);
      if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) {}
      if (A) { A.alarm(false); A.stop(); } if (cursorEl) cursorEl.style.visibility = '';
      K.send({ t: 'mode', m: 'pointer' });
      post.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {}
    },
  };
}
