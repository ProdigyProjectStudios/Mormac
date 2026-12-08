import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { SHAPES } from '@/lib/shapes';

const vert = /* glsl */ `
attribute vec3 aA;
attribute vec3 aB;
attribute vec4 aR;
uniform float uT;
uniform float uTime;
uniform float uScatter;
uniform float uSize;
uniform float uPR;
uniform vec3 uMouse;
uniform float uHover;
varying float vAlpha;

vec2 rot(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }

void main(){
  // calm reshape: each dark particle glides from shape A to shape B,
  // staggered bottom-to-top so the new object builds up smoothly
  float h = clamp((aA.y + aB.y) * 0.22 + 0.5, 0.0, 1.0);
  float tl = clamp(uT * 1.55 - h * 0.38 - aR.x * 0.17, 0.0, 1.0);
  float m = smoothstep(0.0, 1.0, tl);
  m = m * m * (3.0 - 2.0 * m);
  vec3 p = mix(aA, aB, m);
  // gentle loosen in the middle of the morph
  float bulge = sin(3.14159 * tl);
  p += (aR.xyz - 0.5) * 0.14 * bulge;
  p.xz = rot(p.xz, bulge * 0.18 * (aR.y - 0.5));
  // subtle idle breathing
  p += vec3(sin(uTime * 1.0 + aR.x * 40.0), cos(uTime * 0.85 + aR.y * 40.0), sin(uTime * 0.65 + aR.z * 40.0)) * 0.0055;

  // tactile local cursor dispersal: particles softly scatter around the pointer, no colour shift
  vec3 toP = p - uMouse;
  float dist = length(toP);
  float inf = (1.0 - smoothstep(0.0, 1.42, dist)) * uHover;
  vec3 repelDir = normalize(toP + vec3(0.0001, 0.0001, 0.28));
  p += repelDir * inf * (0.52 + aR.z * 0.34) + (aR.xyz - 0.5) * 0.28 * inf;

  // scroll-out: the object drifts apart as the hero leaves
  vec3 dir = normalize(aR.xyz - 0.5 + 0.0001);
  p += dir * uScatter * (0.8 + aR.w * 2.5);

  vAlpha = (1.0 - smoothstep(0.1, 1.0, uScatter)) * (0.55 + aR.y * 0.45);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * uPR * (0.68 + aR.y * 0.52) * (9.0 / -mv.z), 1.0, 14.0);
}
`;

const frag = /* glsl */ `
uniform vec3 uInk;
varying float vAlpha;
void main(){
  // anti-aliased circular micro-dots for crisp rendering on retina & mobile screens
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float edge = 1.0 - smoothstep(0.28, 0.5, d);
  gl_FragColor = vec4(uInk, vAlpha * edge);
}
`;

type Props = {
  scatterRef?: MutableRefObject<number>;
  onShape?: (i: number) => void;
  nextSignal?: number;
  reduced?: boolean;
  className?: string;
};

export function ParticleStage({ scatterRef, onShape, nextSignal = 0, reduced = false, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const onShapeRef = useRef(onShape);
  onShapeRef.current = onShape;
  const triggerNextRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (nextSignal > 0) triggerNextRef.current?.();
  }, [nextSignal]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const w0 = el.clientWidth;
    const mobile = w0 < 700 || matchMedia('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const N = reduced ? 7000 : mobile ? (cores <= 4 ? 9500 : 12000) : cores <= 4 ? 12000 : 18000;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    const pr = Math.min(window.devicePixelRatio || 1, mobile ? 2.5 : 2);
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const targets = SHAPES.map((s) => new THREE.BufferAttribute(s.make(N), 3));
    const geo = new THREE.BufferGeometry();
    const rnd = new Float32Array(N * 4);
    for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random();
    geo.setAttribute('position', targets[0]);
    geo.setAttribute('aA', targets[0]);
    geo.setAttribute('aB', targets[1]);
    geo.setAttribute('aR', new THREE.BufferAttribute(rnd, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);

    const uniforms = {
      uT: { value: 0 },
      uTime: { value: 0 },
      uScatter: { value: 0 },
      uSize: { value: mobile ? 1.55 : 2.0 },
      uPR: { value: pr },
      uInk: { value: new THREE.Color('#2b2a3a') },
      uMouse: { value: new THREE.Vector3(99, 99, 99) },
      uHover: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    const group = new THREE.Group();
    group.add(pts);
    group.rotation.x = 0.42;
    scene.add(group);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.9 ? 12.5 : 10;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitWorld = new THREE.Vector3();
    const hitLocal = new THREE.Vector3();
    const smoothMouse = new THREE.Vector3(99, 99, 99);
    const ndc = new THREE.Vector2();

    const HOLD = 5.2;
    const MORPH = 3.6;
    const COOLDOWN = 1.15;
    let cur = 0;
    let phase: 'idle' | 'morph' = 'idle';
    let phaseStart = 0;
    let cooldownUntil = 0;
    let hoverEnergy = 0;
    let hoverSmooth = 0;
    let brushAcc = 0;
    let lastNdcX = 0;
    let lastNdcY = 0;
    let hasLastNdc = false;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let time = 0;

    const startMorph = () => {
      if (reduced || phase === 'morph' || time < cooldownUntil) return;
      phase = 'morph';
      phaseStart = time;
      brushAcc = 0;
    };
    triggerNextRef.current = startMorph;

    const updatePointer = (clientX: number, clientY: number, isClick = false) => {
      mouse.tx = (clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (clientY / window.innerHeight - 0.5) * 2;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const rx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ry = -(((clientY - rect.top) / rect.height) * 2 - 1);
      const insideCanvas = rx >= -1 && rx <= 1 && ry >= -1 && ry <= 1;
      if (!insideCanvas) {
        hasLastNdc = false;
        return;
      }

      ndc.set(rx, ry);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hitWorld)) {
        group.updateMatrixWorld();
        hitLocal.copy(hitWorld);
        group.worldToLocal(hitLocal);

        const distFromCenter = hitLocal.length();
        const overObject = distFromCenter < 2.25;

        if (overObject) {
          if (smoothMouse.x > 50) smoothMouse.copy(hitLocal);
          hoverEnergy = Math.min(1, hoverEnergy + (isClick ? 0.95 : 0.42));
          if (hasLastNdc) {
            const step = Math.hypot(rx - lastNdcX, ry - lastNdcY);
            if (phase === 'idle' && time >= cooldownUntil) {
              brushAcc += step;
              if (brushAcc > 0.48) startMorph();
            }
          }
        }
        if (isClick && overObject) startMorph();
        lastNdcX = rx;
        lastNdcY = ry;
        hasLastNdc = true;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      updatePointer(e.clientX, e.clientY, false);
    };
    const onDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, true);
    };
    const onLeave = () => {
      hasLastNdc = false;
      brushAcc = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', onDown, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    io.observe(el);
    const onVis = () => { if (document.hidden) visible = false; else { visible = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } } };
    document.addEventListener('visibilitychange', onVis);

    function loop(now: number) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      uniforms.uTime.value = time;
      uniforms.uScatter.value = scatterRef ? scatterRef.current : 0;

      if (!reduced) {
        if (phase === 'idle' && time - phaseStart > HOLD) {
          phase = 'morph';
          phaseStart = time;
          brushAcc = 0;
        } else if (phase === 'morph') {
          const k = Math.min((time - phaseStart) / MORPH, 1);
          uniforms.uT.value = k;
          if (k >= 1) {
            cur = (cur + 1) % targets.length;
            geo.setAttribute('aA', targets[cur]);
            geo.setAttribute('aB', targets[(cur + 1) % targets.length]);
            uniforms.uT.value = 0;
            phase = 'idle';
            phaseStart = time;
            cooldownUntil = time + COOLDOWN;
            onShapeRef.current?.(cur);
          } else if (k > 0.5 && k - dt / MORPH <= 0.5) {
            onShapeRef.current?.((cur + 1) % targets.length);
          }
        }

        // Smooth decay of local cursor dispersal & brush accumulator
        hoverEnergy = Math.max(0, hoverEnergy - dt * 0.85);
        hoverSmooth += (hoverEnergy - hoverSmooth) * Math.min(1, dt * 6.5);
        brushAcc = Math.max(0, brushAcc - dt * 0.14);
        if (hoverSmooth > 0.005) {
          smoothMouse.lerp(hitLocal, Math.min(1, dt * 12));
          uniforms.uMouse.value.copy(smoothMouse);
        }
        uniforms.uHover.value = hoverSmooth;

        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
        group.rotation.y = -0.6 + Math.sin(time * 0.18) * 0.35 + mouse.x * 0.25;
        group.rotation.x = 0.42 + mouse.y * 0.1;
      } else {
        group.rotation.y = -0.6;
      }
      renderer.render(scene, camera);
      if (!reduced || (scatterRef && scatterRef.current > 0)) raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    onShapeRef.current?.(0);

    // reduced motion: re-render on scroll only
    const onScroll = () => { if (reduced && !raf && visible) raf = requestAnimationFrame(loop); };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      triggerNextRef.current = null;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced, scatterRef]);

  return <div ref={host} className={`${className ?? ''} cursor-pointer`} aria-hidden="true" data-testid="canvas-particles" />;
}
