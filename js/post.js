// Gemeinsame Nachbearbeitung für Kart und Party: HDR-Puffer mit MSAA, SSAO, Bloom, Filmkurve, Farbe, Vignette, Tempo-Unschärfe.
import * as THREE from '../lib/three.module.min.js';

export function createPost(renderer, getQuality) {
  const quality0 = getQuality;
  const _q = { get v() { return quality0(); } };
    const hf = THREE.HalfFloatType;
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: hf, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(4, 4); rt.depthTexture.type = THREE.UnsignedIntType;
    const rAO = new THREE.WebGLRenderTarget(4, 4), rAO2 = new THREE.WebGLRenderTarget(4, 4);
    const rA = new THREE.WebGLRenderTarget(4, 4, { type: hf }), rB = new THREE.WebGLRenderTarget(4, 4, { type: hf });
    const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
    const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const bright = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.85,2.2,l),1.); }' });
    const blur = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: vs,
      fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.38).rgb+texture2D(t,vUv-d*1.38).rgb)*.316; c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }' });
    // Umgebungsverdeckung (SSAO) je Bildausschnitt
    const ao = new THREE.ShaderMaterial({ uniforms: { tD: { value: null }, pInv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() }, rad: { value: 1.1 }, vp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 1)) }, n: { value: 1 } }, vertexShader: vs,
      fragmentShader: `uniform sampler2D tD; uniform mat4 pInv, proj; uniform vec2 res; uniform float rad; uniform vec4 vp[4]; uniform int n; varying vec2 vUv;
        vec4 R0;
        vec3 vpos(vec2 uv){ float d = texture2D(tD, uv).x; vec2 l = (uv - R0.xy) / R0.zw; vec4 c = vec4(l * 2. - 1., d * 2. - 1., 1.); vec4 v = pInv * c; return v.xyz / v.w; }
        void main(){
          R0 = vp[0]; for (int i = 1; i < 4; i++) if (i < n && vUv.x >= vp[i].x && vUv.x <= vp[i].x + vp[i].z && vUv.y >= vp[i].y && vUv.y <= vp[i].y + vp[i].w) R0 = vp[i];
          float d = texture2D(tD, vUv).x; if (d >= .9999) { gl_FragColor = vec4(1.); return; }
          vec3 P = vpos(vUv); vec2 px = 1. / res; vec3 N = normalize(cross(vpos(vUv + vec2(px.x, 0.)) - P, vpos(vUv + vec2(0., px.y)) - P));
          float rn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), o = 0.;
          float rr = rad * clamp(-P.z / 12., .6, 3.);
          for (int i = 0; i < 12; i++) { float a = (float(i) + rn) * 2.39996, r = (float(i) + .5) / 12.;
            vec3 S = P + vec3(cos(a), sin(a), 0.) * r * rr + N * rr * .4 * r; vec4 sp = proj * vec4(S, 1.); vec2 su = R0.xy + (sp.xy / sp.w * .5 + .5) * R0.zw;
            vec3 Q = vpos(clamp(su, R0.xy, R0.xy + R0.zw)), v = Q - P; float l = length(v); o += max(0., dot(N, v / max(l, 1e-4)) - .1) * smoothstep(rr * 2.5, 0., l); }
          gl_FragColor = vec4(vec3(clamp(1. - o / 12. * 2.2, 0., 1.)), 1.); }` });
    const comp = new THREE.ShaderMaterial({
      uniforms: { tS: { value: null }, tB: { value: null }, tAO: { value: null }, aoK: { value: 0 }, vp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, bst: { value: [0, 0, 0, 0] }, n: { value: 1 }, exposure: { value: 1.0 }, bloomK: { value: 0.55 } },
      vertexShader: vs,
      fragmentShader: `uniform sampler2D tS,tB,tAO; uniform float aoK; uniform vec4 vp[4]; uniform float bst[4]; uniform int n; uniform float exposure, bloomK; varying vec2 vUv;
        vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
        void main(){
          vec4 r = vp[0]; float b = bst[0];
          for (int i = 1; i < 4; i++) { if (i < n && vUv.x >= vp[i].x && vUv.x <= vp[i].x + vp[i].z && vUv.y >= vp[i].y && vUv.y <= vp[i].y + vp[i].w) { r = vp[i]; b = bst[i]; } }
          vec2 ctr = r.xy + r.zw * vec2(.5, .55), dv = vUv - ctr; vec2 lo = r.xy + .001, hi = r.xy + r.zw - .001;
          vec3 col = texture2D(tS, vUv).rgb;
          if (b > .01) { vec3 acc = col; for (int k = 1; k < 7; k++) acc += texture2D(tS, clamp(vUv - dv * float(k) * .012 * b, lo, hi)).rgb; col = mix(col, acc / 7., smoothstep(.05, .45, length(dv / r.zw))); }
          col *= mix(1., texture2D(tAO, vUv).r, aoK);
          col += texture2D(tB, vUv).rgb * bloomK;
          col *= exposure; col = aces(col);
          float l = dot(col, vec3(.299,.587,.114)); col = mix(vec3(l), col, 1.12);
          col *= mix(vec3(.97,.99,1.04), vec3(1.03,1.,.95), smoothstep(.1,.8,l));
          col = pow(max(col, 0.), vec3(1./2.2));
          vec2 q = (vUv - (r.xy + r.zw * .5)) / r.zw; col *= mix(.78, 1., smoothstep(.85, .25, length(q * vec2(1.1, 1.))));
          gl_FragColor = vec4(col, 1.);
        }` });
    let w0 = 4, h0 = 4;
    return {
      rt, comp,
      setSize(w, h) { w0 = w; h0 = h; rt.setSize(w, h); rAO.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); rAO2.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); ao.uniforms.res.value.set(w, h); rA.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); rB.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); },
      size: () => [w0, h0],
      finish(cam) {
        if (_q.v >= 2 && cam) {
          ao.uniforms.tD.value = rt.depthTexture; ao.uniforms.proj.value.copy(cam.projectionMatrix); ao.uniforms.pInv.value.copy(cam.projectionMatrixInverse);
          for (let i = 0; i < 4; i++) ao.uniforms.vp.value[i].copy(comp.uniforms.vp.value[i]); ao.uniforms.n.value = comp.uniforms.n.value;
          quad.material = ao; renderer.setRenderTarget(rAO); renderer.render(qs, qc);
          quad.material = blur; blur.uniforms.t.value = rAO.texture; blur.uniforms.d.value.set(1.2 / rAO.width, 0); renderer.setRenderTarget(rAO2); renderer.render(qs, qc);
          blur.uniforms.t.value = rAO2.texture; blur.uniforms.d.value.set(0, 1.2 / rAO.height); renderer.setRenderTarget(rAO); renderer.render(qs, qc);
          comp.uniforms.aoK.value = 0.85; comp.uniforms.tAO.value = rAO.texture;
        } else { comp.uniforms.aoK.value = 0; comp.uniforms.tAO.value = rAO.texture; }
        if (_q.v >= 2) {
          quad.material = bright; bright.uniforms.t.value = rt.texture; renderer.setRenderTarget(rA); renderer.render(qs, qc);
          quad.material = blur;
          for (let i = 0; i < 2; i++) { blur.uniforms.t.value = rA.texture; blur.uniforms.d.value.set((1 + i) / rA.width, 0); renderer.setRenderTarget(rB); renderer.render(qs, qc); blur.uniforms.t.value = rB.texture; blur.uniforms.d.value.set(0, (1 + i) / rA.height); renderer.setRenderTarget(rA); renderer.render(qs, qc); }
          comp.uniforms.bloomK.value = 0.55;
        } else comp.uniforms.bloomK.value = 0;
        comp.uniforms.tS.value = rt.texture; comp.uniforms.tB.value = rA.texture;
        quad.material = comp; renderer.setRenderTarget(null); renderer.render(qs, qc);
      },
      dispose() { [rt, rA, rB, rAO, rAO2].forEach(t => t.dispose()); [bright, blur, comp, ao].forEach(m => m.dispose()); },
    };
}

// Einfacher Weg für eine einzelne Kamera über das ganze Bild
export function renderWithPost(renderer, post, scene, cam, boost = 0) {
  const [RW, RH] = post.size(), rt = post.rt;
  rt.viewport.set(0, 0, RW, RH); rt.scissorTest = false;
  renderer.setRenderTarget(rt); renderer.render(scene, cam);
  post.comp.uniforms.vp.value[0].set(0, 0, 1, 1); post.comp.uniforms.bst.value[0] = boost; post.comp.uniforms.n.value = 1;
  post.finish(cam);
}
