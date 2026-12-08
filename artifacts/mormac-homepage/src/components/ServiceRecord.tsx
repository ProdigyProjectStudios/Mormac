import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const B = import.meta.env.BASE_URL + 'brand/';

const ORBIT = [
  { big: '30', unit: 'years', line: 'Trusted by Perth businesses', tag: 'Balcatta, Perth', mode: 'Thirty bands, one carton' },
  { big: '9001', unit: 'ISO', line: 'Certified ISO 9001 suppliers', tag: 'ISO 9001', mode: 'Square-locked strapping' },
  { big: 'Same', unit: 'day', line: 'Same-day & next-day delivery across Perth metro', tag: 'Same-day / next-day', mode: 'Metro routes out of Balcatta' },
  { big: 'AUS', unit: 'wide', line: 'Packaging supplies & machines sold Australia wide', tag: 'Australia-wide', mode: 'Long-haul filament' },
];

const vert = /* glsl */ `
attribute vec4 aD;
attribute vec4 aR;
attribute float aK;
uniform float uTime;
uniform vec4 uW;
uniform float uEnter;
uniform float uTight;
uniform float uScanY;
uniform float uPR;
uniform float uSize;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uMist;
uniform vec3 uYolk;
varying vec3 vC;
varying float vA;
const vec3 BOX = vec3(1.25, 0.85, 0.9);
const float PI = 3.14159265;

vec2 sq(float a){ float c = cos(a), s = sin(a); return vec2(sign(c) * pow(abs(c), 0.3), sign(s) * pow(abs(s), 0.3)); }

void main(){
  vec3 p = position;
  vec3 col = uMist;
  float a = 0.6;
  float size = 1.0;

  if (aK < 0.5) {
    // carton surface
    float tape = aD.x;
    float edge = aD.y;
    col = mix(mix(uPaper * 0.62, uPaper, edge), uYolk, tape);
    a = mix(0.32, 0.95, max(edge, tape));
    float sc = exp(-pow((p.y - uScanY) * 7.0, 2.0));
    col = mix(col, uYolk, sc * 0.8 * (1.0 - tape));
    a = max(a, sc * 0.9);
    size = mix(0.85, 1.25, max(edge, tape));
  } else if (aK < 1.5) {
    // route / strapping filament
    float s = aD.x, u = aD.y, k = aD.z;
    float sp = 0.035 + 0.03 * aR.x;
    float uf = fract(u + uTime * sp);
    float loose = 1.0 - uTight;
    // 0: thirty bands wrapping the carton
    float an = uf * 2.0 * PI + s * 3.0;
    vec2 q = sq(an);
    float r0 = 1.16 + loose * 0.95;
    vec3 p0 = vec3(q.x * BOX.x * r0, (s * 2.0 - 1.0) * BOX.y * 1.02 + sin(an * 2.0 + s * 11.0) * 0.22 * loose, q.y * BOX.z * r0);
    // 1: square-locked straps on three axes
    float ax = mod(k, 3.0);
    float off = (floor(k / 3.0) / 9.0) * 2.0 - 1.0;
    vec2 q1 = sq(uf * 2.0 * PI);
    float r1 = 1.05 + floor(mod(k, 2.0)) * 0.03;
    vec3 p1;
    if (ax < 0.5) p1 = vec3(off * BOX.x * 0.82, q1.x * BOX.y * r1, q1.y * BOX.z * r1);
    else if (ax < 1.5) p1 = vec3(q1.x * BOX.x * r1, off * BOX.y * 0.82, q1.y * BOX.z * r1);
    else p1 = vec3(q1.x * BOX.x * r1, q1.y * BOX.y * r1, off * BOX.z * 0.82);
    // 2: manhattan metro routes leaving the carton
    float ang = -0.35 + (s - 0.5) * 2.4;
    float L = 2.4 + aR.y * 2.6;
    vec2 dir = vec2(cos(ang), sin(ang));
    vec2 c1 = vec2(dir.x * L, 0.0);
    vec2 c2 = vec2(dir.x * L, dir.y * L);
    vec2 xz = uf < 0.5 ? mix(vec2(0.0), c1, uf * 2.0) : mix(c1, c2, uf * 2.0 - 1.0);
    vec3 p2 = vec3(xz.x, -BOX.y + 0.04 + aR.z * 0.04, xz.y);
    p2.xz += sign(dir) * vec2(BOX.x, BOX.z) * 0.15;
    // 3: long-haul arcs out across the country
    float a3 = s * 2.0 * PI + aR.w * 0.2;
    float D = 5.0 + aR.y * 6.0;
    vec3 p3 = vec3(cos(a3) * D * uf, -BOX.y + sin(uf * PI) * (1.2 + D * 0.32), sin(a3) * D * uf * 0.75);
    p = p0 * uW.x + p1 * uW.y + p2 * uW.z + p3 * uW.w;
    float head = smoothstep(0.82, 1.0, fract(u * 3.0 + s * 7.0 - uTime * 0.22));
    col = mix(uMist, uYolk, head);
    a = 0.4 + head * 0.6;
    size = 0.9 + head * 0.8;
    a *= 1.0 - (uW.z + uW.w) * smoothstep(0.7, 1.0, uf) * 0.8;
  } else if (aK < 2.5) {
    // scan field lattice
    float scale = mix(2.0, 1.2, uTight) + uW.y * -0.08 + uW.w * 0.9 + uW.z * 0.25;
    p = aD.xyz * BOX * scale;
    float d = p.y - uScanY * scale * 0.95;
    float band = exp(-d * d * 18.0);
    col = mix(uMist * 0.7, uYolk, band);
    a = 0.14 + band * 0.85 + uW.y * 0.12;
    size = 0.75 + band * 0.7;
  } else {
    // warehouse floor grid
    p = vec3(aD.x, -BOX.y - 0.02, aD.y);
    float r = length(aD.xy);
    a = (0.1 + 0.2 * (uW.z + uW.w)) * (1.0 - smoothstep(3.0, 8.0, r));
    float ring = exp(-pow(r - fract(uTime * 0.12) * 8.0, 2.0) * 3.0) * (uW.z + uW.w);
    col = mix(uMist * 0.6, uYolk, ring);
    a += ring * 0.5;
    size = 0.8;
  }

  // assemble as the section enters
  float e = clamp(uEnter * 1.7 - aR.x * 0.7, 0.0, 1.0);
  e = e * e * (3.0 - 2.0 * e);
  vec3 sc = normalize(aR.xyz - 0.5 + 0.0001) * (5.0 + aR.w * 6.0);
  p = mix(p + sc, p, e);
  a *= 0.15 + 0.85 * e;

  vC = col;
  vA = a;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * uPR * size * (10.0 / -mv.z), 1.0, 10.0);
}
`;

const frag = /* glsl */ `
varying vec3 vC;
varying float vA;
void main(){ gl_FragColor = vec4(vC, vA); }
`;

const boxVert = /* glsl */ `
varying vec3 vN;
varying vec3 vP;
void main(){ vN = normal; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const boxFrag = /* glsl */ `
uniform vec3 uInk;
uniform vec3 uWarm;
uniform float uScanY;
varying vec3 vN;
varying vec3 vP;
void main(){
  float l = 0.55 + 0.45 * max(dot(vN, normalize(vec3(-0.3, 1.0, 0.5))), 0.0);
  vec3 c = vec3(0.045, 0.047, 0.044) * l + vec3(0.035, 0.032, 0.018) * max(vN.y, 0.0);
  c += uWarm * 0.08 * exp(-pow((vP.y - uScanY) * 9.0, 2.0));
  gl_FragColor = vec4(c, 1.0);
}
`;

function build() {
  const BX = [1.25, 0.85, 0.9];
  const NC = 2600, STR = 30, PER = 128, G = 12, FL = 24;
  const NS = STR * PER;
  const NL = 6 * G * G;
  const NF = FL * FL;
  const N = NC + NS + NL + NF;
  const pos = new Float32Array(N * 3), d = new Float32Array(N * 4), r = new Float32Array(N * 4), k = new Float32Array(N);
  for (let i = 0; i < r.length; i++) r[i] = Math.random();
  let n = 0;
  const areas = [BX[1] * BX[2], BX[1] * BX[2], BX[0] * BX[2], BX[0] * BX[2], BX[0] * BX[1], BX[0] * BX[1]];
  const tot = areas.reduce((x, y) => x + y, 0);
  for (let i = 0; i < NC; i++, n++) {
    let x = 0, y = 0, z = 0, edge = 0;
    if (i < NC * 0.3) {
      // edges
      const e = Math.floor(Math.random() * 12), t = Math.random() * 2 - 1;
      const sa = e & 1 ? 1 : -1, sb = e & 2 ? 1 : -1, ax = Math.floor(e / 4);
      if (ax === 0) { x = t * BX[0]; y = sa * BX[1]; z = sb * BX[2]; }
      else if (ax === 1) { x = sa * BX[0]; y = t * BX[1]; z = sb * BX[2]; }
      else { x = sa * BX[0]; y = sb * BX[1]; z = t * BX[2]; }
      edge = 1;
    } else {
      let f = Math.random() * tot, fi = 0;
      while (f > areas[fi]) { f -= areas[fi]; fi++; }
      const u = Math.random() * 2 - 1, v = Math.random() * 2 - 1, sg = fi % 2 ? 1 : -1;
      if (fi < 2) { x = sg * BX[0]; y = u * BX[1]; z = v * BX[2]; }
      else if (fi < 4) { x = u * BX[0]; y = sg * BX[1]; z = v * BX[2]; }
      else { x = u * BX[0]; y = v * BX[1]; z = sg * BX[2]; }
      // flap seam on top
      if (fi === 3 && Math.abs(z) < 0.012) edge = 0.7;
    }
    const tape = Math.abs(z) < 0.17 && (y > BX[1] - 0.001 || (Math.abs(x) > BX[0] - 0.001 && y > BX[1] * 0.35)) ? 1 : 0;
    pos.set([x, y, z], n * 3);
    d.set([tape, edge, 0, 0], n * 4);
    k[n] = 0;
  }
  for (let s = 0; s < STR; s++) for (let j = 0; j < PER; j++, n++) {
    d.set([s / (STR - 1), j / PER, s, Math.random()], n * 4);
    r[n * 4] = (s * 0.137) % 1;
    k[n] = 1;
  }
  for (let f = 0; f < 6; f++) for (let a = 0; a < G; a++) for (let b = 0; b < G; b++, n++) {
    const u = (a / (G - 1)) * 2 - 1, v = (b / (G - 1)) * 2 - 1, sg = f % 2 ? 1 : -1;
    const v3 = f < 2 ? [sg, u, v] : f < 4 ? [u, sg, v] : [u, v, sg];
    d.set([v3[0], v3[1], v3[2], 0], n * 4);
    k[n] = 2;
  }
  for (let a = 0; a < FL; a++) for (let b = 0; b < FL; b++, n++) {
    d.set([(a / (FL - 1) - 0.5) * 16, (b / (FL - 1) - 0.5) * 16, 0, 0], n * 4);
    k[n] = 3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aD', new THREE.BufferAttribute(d, 4));
  geo.setAttribute('aR', new THREE.BufferAttribute(r, 4));
  geo.setAttribute('aK', new THREE.BufferAttribute(k, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30);
  return geo;
}

function buildFilamentLines(source: THREE.BufferGeometry) {
  const count = 30 * 128 * 2;
  const position = new Float32Array(count * 3), d = new Float32Array(count * 4), r = new Float32Array(count * 4), k = new Float32Array(count);
  const sd = source.getAttribute('aD'), sr = source.getAttribute('aR');
  let n = 0;
  for (let band = 0; band < 30; band++) for (let j = 0; j < 128; j++) {
    for (const part of [j, (j + 1) % 128]) {
      const from = 2600 + band * 128 + part;
      d.set([sd.getX(from), sd.getY(from), sd.getZ(from), sd.getW(from)], n * 4);
      r.set([sr.getX(from), sr.getY(from), sr.getZ(from), sr.getW(from)], n * 4);
      k[n] = 1;
      n++;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geo.setAttribute('aD', new THREE.BufferAttribute(d, 4));
  geo.setAttribute('aR', new THREE.BufferAttribute(r, 4));
  geo.setAttribute('aK', new THREE.BufferAttribute(k, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30);
  return geo;
}

// approximate screen anchors per mode, in world space (pre-group rotation)
const ANCHORS: [number, number, number][] = [
  [0, 1.55, 0],
  [1.31, 0.9, 0.95],
  [3.6, -0.85, -2.2],
  [-5.2, 2.6, 0],
];

function useReduced() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setR(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return r;
}

export function ServiceRecord() {
  const reduced = useReduced();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const modeRef = useRef(0);
  modeRef.current = i;
  const kick = useRef<() => void>(() => {});
  const sec = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const tagA = useRef<HTMLDivElement>(null);
  const tagB = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<() => void>(() => {});
  const [inView, setInView] = useState(false);

  // auto-advance until the visitor picks a fact
  useEffect(() => {
    if (!auto || !inView || reduced) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % ORBIT.length), 7000);
    return () => window.clearTimeout(t);
  }, [i, auto, inView, reduced]);

  useEffect(() => {
    measureRef.current();
    kick.current();
  }, [i]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-sr-rule]',
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top 90%', end: 'top 42%', scrub: 0.75 } },
      );
      gsap.fromTo(
        '[data-sr-stage]',
        { y: 32, opacity: 0.45 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top 92%', end: 'top 44%', scrub: 0.8 } },
      );
      gsap.fromTo(
        '[data-sr-fact]',
        { x: 22, opacity: 0.35 },
        { x: 0, opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '[data-sr-facts]', start: 'top 92%', end: 'top 44%', scrub: 0.75 } },
      );
      gsap.fromTo(
        '[data-sr-badge]',
        { y: 24, opacity: 0.35 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '[data-sr-badge]', start: 'top 95%', end: 'top 64%', scrub: 0.8 } },
      );
    }, sec);
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const el = host.current, s = sec.current;
    if (!el || !s) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    const pr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const group = new THREE.Group();
    scene.add(group);

    const ink = new THREE.Color('hsl(247, 18%, 13%)');
    const uniforms = {
      uTime: { value: 0 },
      uW: { value: new THREE.Vector4(1, 0, 0, 0) },
      uEnter: { value: reduced ? 1 : 0 },
      uTight: { value: reduced ? 1 : 0 },
      uScanY: { value: 0 },
      uPR: { value: pr },
      uSize: { value: 2.45 },
      uInk: { value: ink },
      uPaper: { value: new THREE.Color('hsl(45, 30%, 88%)') },
      uMist: { value: new THREE.Color('hsl(206, 17%, 62%)') },
      uYolk: { value: new THREE.Color('hsl(49, 100%, 52%)') },
    };
    const geo = build();
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, depthTest: true });
    const pts = new THREE.Points(geo, mat);
    pts.renderOrder = 2;
    group.add(pts);

    const boxGeo = new THREE.BoxGeometry(2.5 * 0.985, 1.7 * 0.985, 1.8 * 0.985);
    const boxMat = new THREE.ShaderMaterial({
      vertexShader: boxVert, fragmentShader: boxFrag,
      uniforms: { uInk: { value: new THREE.Color('hsl(247, 16%, 19%)') }, uWarm: { value: new THREE.Color('hsl(45, 80%, 70%)') }, uScanY: uniforms.uScanY },
    });
    const box = new THREE.Mesh(boxGeo, boxMat);
    box.renderOrder = 1;
    group.add(box);

    // Real solid packing tape gives the parcel a legible silhouette at every angle.
    const tapeMat = new THREE.MeshBasicMaterial({ color: '#c9a800' });
    const tapeTop = new THREE.Mesh(new THREE.BoxGeometry(2.49, 0.015, 0.31), tapeMat);
    tapeTop.position.y = 0.842;
    const tapeFront = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.69, 0.31), tapeMat);
    tapeFront.position.x = 1.245;
    const tapeBack = tapeFront.clone();
    tapeBack.position.x = -1.245;
    group.add(tapeTop, tapeFront, tapeBack);

    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: '#aaa58e', transparent: true, opacity: 0.62 });
    group.add(new THREE.LineSegments(edgeGeo, edgeMat));

    // Continuous filament supplements the particle trails; same vertex shader,
    // so its routes morph between precisely the same four physical behaviours.
    const lineGeo = buildFilamentLines(geo);
    const lineMat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false });
    const routes = new THREE.LineSegments(lineGeo, lineMat);
    routes.renderOrder = 3;
    group.add(routes);

    let W = 1, H = 1;
    let tagBox = [{ w: 120, h: 28 }, { w: 170, h: 28 }];
    let readoutBox = { w: 220, h: 120 };
    const measureTags = () => {
      const aEl = tagA.current, bEl = tagB.current, rEl = readoutRef.current;
      if (aEl) tagBox[0] = { w: aEl.offsetWidth || 120, h: aEl.offsetHeight || 28 };
      if (bEl) tagBox[1] = { w: bEl.offsetWidth || 170, h: bEl.offsetHeight || 28 };
      if (rEl) readoutBox = { w: rEl.offsetWidth || 220, h: rEl.offsetHeight || 120 };
    };
    measureRef.current = () => {
      requestAnimationFrame(measureTags);
    };

    const resize = () => {
      W = el.clientWidth || 1; H = el.clientHeight || 1;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      const narrow = W / H < 1;
      camera.position.set(0, 2.15, narrow ? 11.8 : 8.3);
      camera.lookAt(0, -0.15, 0);
      camera.updateProjectionMatrix();
      measureTags();
    };
    resize();
    const ro = new ResizeObserver(() => { resize(); kick.current(); });
    ro.observe(el);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      const r = s.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    s.addEventListener('pointermove', onMove, { passive: true });

    let prog = 0;
    const onScroll = () => {
      const r = s.getBoundingClientRect();
      const vh = window.innerHeight;
      prog = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let visible = false, raf = 0, last = performance.now(), time = 0;
    const w = [1, 0, 0, 0];
    const v = new THREE.Vector3();
    const tags = [tagA.current, tagB.current];

    function frame(dt: number) {
      const m = modeRef.current;
      const kf = reduced ? 1 : 1 - Math.exp(-dt * 2.4);
      for (let j = 0; j < 4; j++) w[j] += ((j === m ? 1 : 0) - w[j]) * kf;
      uniforms.uW.value.set(w[0], w[1], w[2], w[3]);
      const enterT = reduced ? 1 : Math.min(1, prog * 1.15);
      uniforms.uEnter.value += (enterT - uniforms.uEnter.value) * (reduced ? 1 : 1 - Math.exp(-dt * 3));
      const tightT = reduced ? 1 : Math.min(1, Math.max(0, (prog - 0.35) / 0.65)) * 0.85 + w[1] * 0.15;
      uniforms.uTight.value += (tightT - uniforms.uTight.value) * (reduced ? 1 : 1 - Math.exp(-dt * 2));
      uniforms.uTime.value = time;
      uniforms.uScanY.value = reduced ? 0.25 : Math.sin(time * 0.7) * 0.95;
      mouse.x += (mouse.tx - mouse.x) * (reduced ? 0 : 0.05);
      mouse.y += (mouse.ty - mouse.y) * (reduced ? 0 : 0.05);
      group.rotation.y = -0.62 + (reduced ? 0 : Math.sin(time * 0.15) * 0.3) + mouse.x * 0.28 + w[3] * 0.4;
      group.rotation.x = mouse.y * 0.08 + w[2] * 0.12 + w[3] * 0.05;
      const sc = 1 - w[3] * 0.35 - w[2] * 0.1;
      group.scale.setScalar(sc);
      group.updateMatrixWorld();
      renderer.render(scene, camera);
      // project labels with viewport + readout safe-zone clamping (zero layout reads per frame)
      const anchors = [ANCHORS[0], ANCHORS[m]];
      const placed: { x: number; y: number; w: number; h: number }[] = [];
      const padX = 10;
      const topMin = 24;
      const bottomMax = Math.max(topMin + 20, H - 62);
      const avoidW = readoutBox.w + 22;
      const avoidH = readoutBox.h + 24;

      for (let j = 0; j < 2; j++) {
        const t = tags[j];
        if (!t) continue;
        const tw = tagBox[j].w;
        const th = tagBox[j].h;
        v.set(anchors[j][0], anchors[j][1], anchors[j][2]).applyMatrix4(group.matrixWorld).project(camera);
        let px = (v.x * 0.5 + 0.5) * W + 10;
        let py = (-v.y * 0.5 + 0.5) * H;

        // Clamp inside container horizontally and vertically
        px = Math.max(padX, Math.min(W - tw - padX, px));
        py = Math.max(topMin + th / 2, Math.min(bottomMax - th / 2, py));

        // Keep completely clear of top-left FACT readout
        if (px < avoidW && py - th / 2 < avoidH) {
          if (avoidW + tw + padX <= W) {
            px = avoidW;
          } else {
            py = Math.min(bottomMax - th / 2, avoidH + th / 2 + 8);
          }
        }

        // Prevent the two floating tags from overlapping each other
        if (j === 1 && placed[0]) {
          const p0 = placed[0];
          const overlapX = px < p0.x + p0.w + 8 && px + tw + 8 > p0.x;
          const overlapY = Math.abs(py - p0.y) < (th + p0.h) / 2 + 10;
          if (overlapX && overlapY) {
            const below = p0.y + (th + p0.h) / 2 + 12;
            const above = p0.y - (th + p0.h) / 2 - 12;
            if (below <= bottomMax - th / 2) py = below;
            else if (above >= topMin + th / 2 && !(px < avoidW && above - th / 2 < avoidH)) py = above;
          }
        }

        placed[j] = { x: px, y: py, w: tw, h: th };
        t.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      }
    }

    function loop(now: number) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      frame(dt);
      if (!reduced) raf = requestAnimationFrame(loop);
    }
    const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    kick.current = start;

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting && !document.hidden;
      setInView(en.isIntersecting);
      if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { rootMargin: '80px 0px' });
    io.observe(s);
    const onVis = () => {
      if (document.hidden) { visible = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
      else { const r = s.getBoundingClientRect(); visible = r.bottom > 0 && r.top < window.innerHeight; start(); }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      kick.current = () => {};
      ro.disconnect();
      io.disconnect();
      s.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      geo.dispose(); mat.dispose(); boxGeo.dispose(); boxMat.dispose();
      tapeMat.dispose(); tapeTop.geometry.dispose(); tapeFront.geometry.dispose(); edgeGeo.dispose(); edgeMat.dispose(); lineGeo.dispose(); lineMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced]);

  const pick = (k: number) => { setAuto(false); setI(k); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); const n = (i + 1) % 4; pick(n); document.getElementById('sr-fact-' + n)?.focus(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (i + 3) % 4; pick(n); document.getElementById('sr-fact-' + n)?.focus(); }
  };
  const o = ORBIT[i];

  return (
    <section ref={sec} aria-label="Mormac service record: delivery and credentials" className="sr relative overflow-hidden text-paper">
      <div className="sr-light" aria-hidden="true" />
      <div className="relative max-w-[1600px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 pt-14 sm:pt-16 md:pt-20 pb-10 md:pb-14">
        <div className="relative flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.2em] sm:tracking-[0.22em] text-mist">
          <p><span className="inline-block w-2 h-2 bg-yolk mr-3 align-middle" />Mormac / service record</p>
          <p>Balcatta <span className="text-yolk">→</span> Perth <span className="text-yolk">→</span> Australia-wide</p>
          <div data-sr-rule className="absolute inset-x-0 bottom-0 h-px bg-paper/15 origin-left will-change-transform" />
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 mt-6">
          {/* instrument */}
          <div data-sr-stage className="lg:col-span-8 relative will-change-transform">
            <div className="relative h-[48vh] min-h-[320px] sm:h-[56vh] max-h-[760px] lg:h-[74vh]">
              <div ref={host} className="absolute inset-0" aria-hidden="true" data-testid="canvas-service-record" />
              {/* projected labels */}
              <div ref={tagA} className="sr-tag" aria-hidden="true">
                <span className="sr-tag-in"><i />Balcatta, WA</span>
              </div>
              <div ref={tagB} className="sr-tag" aria-hidden="true">
                <span key={i} className="sr-tag-in sr-pop yolk"><i />{o.tag}</span>
              </div>
              {/* corner reticles */}
              <span className="sr-corner tl" aria-hidden="true" /><span className="sr-corner tr" aria-hidden="true" />
              <span className="sr-corner bl" aria-hidden="true" /><span className="sr-corner br" aria-hidden="true" />
              {/* readout */}
              <div ref={readoutRef} className="absolute left-0 top-2 md:top-4 z-10 pointer-events-none select-text" aria-live="polite">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-mist">Fact {String(i + 1).padStart(2, '0')} / 04</p>
                <div key={i} className="sr-pop mt-2 flex items-end gap-3">
                  <span className="font-display font-black uppercase leading-[0.8] text-[18vw] sm:text-[14vw] lg:text-[8.5vw] text-paper" data-testid="text-orbit-big">{o.big}</span>
                  <span className="mb-[0.6em] font-mono uppercase tracking-[0.3em] text-[10.5px] md:text-[12px] text-yolk">{o.unit}</span>
                </div>
              </div>
              <div className="absolute right-0 bottom-3 text-right font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-mist pointer-events-none">
                <p key={i} className="sr-pop">{o.mode}</p>
                <p className="mt-1 text-paper/40">Perth · Balcatta · Australia-wide</p>
              </div>
            </div>
          </div>

          {/* fact controls */}
          <div className="lg:col-span-4 flex flex-col justify-center">
            <div data-sr-facts role="group" aria-label="Select a fact" onKeyDown={onKey} className="border-t border-paper/15">
              {ORBIT.map((x, k) => (
                <button
                  key={k}
                  data-sr-fact
                  id={'sr-fact-' + k}
                  onClick={() => pick(k)}
                  aria-pressed={k === i}
                  aria-label={`${x.big} ${x.unit}: ${x.line}`}
                  className={`sr-fact group relative w-full text-left border-b border-paper/15 py-4 sm:py-5 md:py-6 pl-7 sm:pl-8 pr-2 focus-visible:outline-none will-change-transform ${k === i ? 'on' : ''}`}
                  data-testid={`button-fact-${k}`}
                >
                  <span className="sr-mark" aria-hidden="true" />
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[10.5px] text-mist">{String(k + 1).padStart(2, '0')}</span>
                    <span className="font-display font-extrabold uppercase text-[24px] sm:text-[26px] md:text-[30px] leading-none sr-fact-title">{x.big} {x.unit}</span>
                  </span>
                  <span className="mt-2 block text-[13.5px] leading-snug text-paper/65 max-w-[34ch]">{x.line}</span>
                  {k === i && auto && !reduced && <span key={'p' + i} className="sr-progress" aria-hidden="true" />}
                </button>
              ))}
            </div>
            <div data-sr-badge className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4 rounded-2xl bg-paper px-4 py-3 text-ink will-change-transform">
              <img src={B + 'iso-9001.png'} alt="ISO 9001 certified" className="h-10 sm:h-12 w-auto" />
              <img src={B + 'google-rating.png'} alt="Google rating badge" className="h-9 sm:h-10 w-auto" />
              <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.18em] text-right text-steel">Credentials<br />on file</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
