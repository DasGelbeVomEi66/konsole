// Partikel für St. Aurel: Regen über dem Hof und Staub im Lichtkegel der Taschenlampe.
import * as THREE from '../../lib/three.module.min.js';

export function makeRain(n, area) {
  const pos = new Float32Array(n * 6), off = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = area.x0 + Math.random() * (area.x1 - area.x0), z = area.z0 + Math.random() * (area.z1 - area.z0), y = Math.random() * area.h;
    pos.set([x, y, z, x + 0.02, y - 0.35, z], i * 6); off[i * 2] = off[i * 2 + 1] = Math.random();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('off', new THREE.BufferAttribute(off, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, h: { value: area.h }, flash: { value: 0 }, lp: { value: new THREE.Vector3() }, ld: { value: new THREE.Vector3(0, 0, -1) }, lon: { value: 0 } },
    vertexShader: `attribute float off; uniform float t,h; uniform vec3 lp,ld; varying float vL; uniform float lon;
      void main(){ vec3 p=position; p.y=mod(p.y - t*9. - off*h, h); vec3 d=p-lp; float dist=length(d); float c=dot(d/dist, ld);
      vL = lon*smoothstep(.9,.97,c)*clamp(6./(dist*dist+1.),0.,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: 'uniform float flash; varying float vL; void main(){ gl_FragColor=vec4(vec3(.55,.62,.7)*(flash*.22+vL*.7+.03),1.); }' });
  const L = new THREE.LineSegments(g, m); L.frustumCulled = false; return L;
}

// Staub im Lichtkegel
export function makeDust(n) {
  const pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, cen: { value: new THREE.Vector3() }, lp: { value: new THREE.Vector3() }, ld: { value: new THREE.Vector3(0, 0, -1) }, lon: { value: 1 }, size: { value: 6 } },
    vertexShader: `uniform float t,lon,size; uniform vec3 cen,lp,ld; varying float a;
      void main(){ vec3 p = position*6. - 3.; p += vec3(sin(t*.13+position.y*40.), sin(t*.07+position.x*30.)*.5, cos(t*.11+position.z*50.))*.25;
        vec3 w = cen + mod(p - cen + 3., 6.) - 3.; vec3 d = w - lp; float dist = length(d); float c = dot(d/max(dist,.001), ld);
        a = lon * smoothstep(.93,.985,c) * smoothstep(7.,.5,dist) * smoothstep(.15,.6,dist);
        vec4 mv = modelViewMatrix*vec4(w,1.); gl_Position = projectionMatrix*mv; gl_PointSize = size/(-mv.z); }`,
    fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vec3(1.,.95,.85)*a*(1.-d*2.)*.5,1.); }' });
  const P = new THREE.Points(g, m); P.frustumCulled = false; return P;
}
