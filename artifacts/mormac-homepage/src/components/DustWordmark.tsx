import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const vertex = /* glsl */ `
  attribute vec3 aStart;
  attribute vec4 aRandom;
  uniform float uEnter;
  uniform float uWorld;
  uniform float uPR;
  varying float vAlpha;
  void main() {
    float normX = position.x / uWorld + 0.5;
    float delay = normX * 1.55 + aRandom.w * 0.28;
    float k = clamp((uEnter - delay) / 0.85, 0.0, 1.0);
    float enter = 1.0 - pow(1.0 - k, 3.0);
    vec3 p = mix(aStart, position, enter);
    // Fade in smoothly as each grain enters, then fade out right as the crisp solid letter locks in behind it
    float fadeIn = smoothstep(0.0, 0.14, k);
    float settleFade = 1.0 - smoothstep(0.76, 1.0, k);
    vAlpha = fadeIn * settleFade * (0.72 + aRandom.x * 0.28);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    // Slightly larger soft grains while in flight, tightening as they settle
    float size = mix(3.4, 2.2, enter) * (0.75 + aRandom.y * 0.5);
    gl_PointSize = size * uPR;
  }
`;

const fragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, d);
    vec3 yolk = vec3(0.996, 0.816, 0.0);
    gl_FragColor = vec4(yolk, vAlpha * soft);
  }
`;

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

/** The wordmark forms from fine, smooth particles gliding in from the left into razor-sharp solid lettering. */
export function DustWordmark({ text, reduced }: { text: string; reduced: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const solidRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapElement = wrap.current;
    const hostElement = host.current;
    const solidCanvas = solidRef.current;
    if (!wrapElement || !hostElement || !solidCanvas) return;

    const section: HTMLDivElement = wrapElement;
    const el: HTMLDivElement = hostElement;
    const solidEl: HTMLCanvasElement = solidCanvas;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    let disposed = false;
    let raf = 0;
    let geometry: THREE.BufferGeometry | undefined;
    let material: THREE.ShaderMaterial | undefined;
    let ro: ResizeObserver | undefined;
    let io: IntersectionObserver | undefined;
    let rebuild: (() => void) | undefined;
    let resizeTimer = 0;
    let lastTime = 0;
    let visible = false;
    const TOTAL = 2.85;
    let enter = reduced ? TOTAL : 0;
    let done = reduced;
    let W = 1;
    let H = 1;

    const pr = Math.min(window.devicePixelRatio || 1, 1.5);
    const solidPr = Math.min(window.devicePixelRatio || 1, 2);
    const camera = new THREE.OrthographicCamera(-5, 5, 3, -3, 0.1, 10);
    camera.position.z = 5;
    const scene = new THREE.Scene();
    const uniforms = { uEnter: { value: enter }, uWorld: { value: 10 }, uPR: { value: pr } };
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    el.appendChild(renderer.domElement);

    const styles = getComputedStyle(document.documentElement);
    const yolkCss = `hsl(${styles.getPropertyValue('--yolk')})`;

    function applySolidReveal(t: number) {
      if (t >= TOTAL - 0.05) {
        solidEl.style.maskImage = 'none';
        solidEl.style.webkitMaskImage = 'none';
        solidEl.style.opacity = '1';
        return;
      }
      // Track the settling edge of the particle wave so crisp solid letters materialize seamlessly
      // right as each column's particles land — zero pixelation and zero size change.
      const lead = ((t - 0.62) / 1.55) * 100;
      const tail = lead - 22;
      const grad = `linear-gradient(90deg, #000 ${tail.toFixed(2)}%, transparent ${lead.toFixed(2)}%)`;
      solidEl.style.maskImage = grad;
      solidEl.style.webkitMaskImage = grad;
      solidEl.style.opacity = lead <= 0 ? '0' : '1';
    }

    function start() {
      if (!raf && !done && visible && !document.hidden && !disposed) {
        lastTime = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function frame(now: number) {
      raf = 0;
      if (!visible || document.hidden || disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      enter = reduced ? TOTAL : Math.min(TOTAL, enter + dt);
      uniforms.uEnter.value = enter;
      applySolidReveal(enter);
      renderer.render(scene, camera);
      if (enter < TOTAL) {
        raf = requestAnimationFrame(frame);
      } else {
        done = true;
        el.style.opacity = '0';
        applySolidReveal(TOTAL);
      }
    }

    async function setup() {
      await document.fonts.load('900 160px "Big Shoulders Display"');
      if (disposed) return;

      let disposedGeometry: THREE.BufferGeometry | undefined;
      rebuild = () => {
        if (disposed) return;
        W = el.clientWidth || 1;
        H = el.clientHeight || 1;
        renderer.setSize(W, H, false);

        const worldH = 5;
        const worldW = (worldH * W) / H;
        uniforms.uWorld.value = worldW;
        camera.left = -worldW / 2;
        camera.right = worldW / 2;
        camera.top = worldH / 2;
        camera.bottom = -worldH / 2;
        camera.updateProjectionMatrix();

        // Compute one exact font size shared identically by both the crisp solid canvas
        // and the particle sampler so the settled letters match to 0.0px at every width.
        const sctx = solidEl.getContext('2d');
        if (!sctx) return;
        solidEl.width = Math.round(W * solidPr);
        solidEl.height = Math.round(H * solidPr);
        sctx.setTransform(solidPr, 0, 0, solidPr, 0, 0);
        sctx.clearRect(0, 0, W, H);

        const baseSize = Math.round(H * 1.35);
        sctx.font = `900 ${baseSize}px "Big Shoulders Display", sans-serif`;
        const measured = sctx.measureText(text.toUpperCase()).width || 1;
        const exactFont = baseSize * ((W * 0.96) / measured);
        const fontStr = `900 ${exactFont}px "Big Shoulders Display", sans-serif`;

        // Draw razor-sharp solid wordmark on high-DPI canvas
        sctx.font = fontStr;
        sctx.fillStyle = yolkCss;
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';
        sctx.fillText(text.toUpperCase(), W / 2, H * 0.51);

        // Sample particles from the exact same font metric & position
        const sample = document.createElement('canvas');
        const sx = Math.min(W, 1200);
        const sy = Math.max(100, Math.round((sx * H) / W));
        const scale = sx / W;
        sample.width = sx;
        sample.height = sy;
        const ctx = sample.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.font = `900 ${exactFont * scale}px "Big Shoulders Display", sans-serif`;
        ctx.fillStyle = '#000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text.toUpperCase(), sx / 2, sy * 0.51);

        const pixels = ctx.getImageData(0, 0, sx, sy).data;
        const rand = seeded(1947);
        const candidates: number[] = [];
        const step = W < 600 ? 3 : 3;
        for (let y = 1; y < sy - 1; y += step) {
          for (let x = 1; x < sx - 1; x += step) {
            const idx = (y * sx + x) * 4;
            if (pixels[idx + 3] > 128) {
              // Sub-pixel organic jitter breaks up grid/scanline banding completely
              const jx = x + (rand() - 0.5) * step * 0.9;
              const jy = y + (rand() - 0.5) * step * 0.9;
              candidates.push(jx, jy);
            }
          }
        }
        const count = candidates.length / 2;
        if (!count) return;

        const pos = new Float32Array(count * 3);
        const starts = new Float32Array(count * 3);
        const random = new Float32Array(count * 4);
        for (let i = 0; i < count; i++) {
          const px = candidates[i * 2];
          const py = candidates[i * 2 + 1];
          const x = (px / sx - 0.5) * worldW;
          const y = (0.5 - py / sy) * worldH;
          pos.set([x, y, 0], i * 3);
          // Short leftward offset + gentle vertical scatter
          const dx = -(0.35 + rand() * 0.85) * (worldW * 0.14);
          const dy = (rand() - 0.5) * (worldH * 0.16);
          starts.set([x + dx, y + dy, 0], i * 3);
          random.set([rand(), rand(), rand(), rand()], i * 4);
        }

        const next = new THREE.BufferGeometry();
        next.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        next.setAttribute('aStart', new THREE.BufferAttribute(starts, 3));
        next.setAttribute('aRandom', new THREE.BufferAttribute(random, 4));
        if (!material) {
          material = new THREE.ShaderMaterial({
            vertexShader: vertex,
            fragmentShader: fragment,
            uniforms,
            transparent: true,
            depthWrite: false,
          });
          scene.add(new THREE.Points(next, material));
        } else {
          const points = scene.children[0] as THREE.Points;
          points.geometry = next;
        }
        disposedGeometry?.dispose();
        disposedGeometry = next;
        geometry = next;

        section.classList.add('ready');
        applySolidReveal(enter);
        if (!done) renderer.render(scene, camera);
      };

      rebuild();
      ro = new ResizeObserver(() => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          rebuild?.();
          start();
        }, 100);
      });
      ro.observe(el);

      const onVisibility = () => {
        if (document.hidden) {
          visible = false;
          cancelAnimationFrame(raf);
          raf = 0;
        } else {
          const r = section.getBoundingClientRect();
          visible = r.bottom > 0 && r.top < innerHeight + 80;
          start();
        }
      };
      document.addEventListener('visibilitychange', onVisibility);
      io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible) start();
          else {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        },
        { rootMargin: '80px 0px' },
      );
      io.observe(section);

      return () => {
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }

    let cleanupVis: (() => void) | undefined;
    void setup().then((fn) => {
      cleanupVis = fn;
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      cleanupVis?.();
      io?.disconnect();
      ro?.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [text, reduced]);

  return (
    <div ref={wrap} className="dw relative w-full select-none overflow-hidden" data-testid="text-footer-wordmark" aria-label={text}>
      <div className="dw-head" aria-hidden="true"><span>Built to hold.</span><span>Made to move.</span></div>
      <div className="relative h-[25vw] min-h-[130px] max-h-[390px]">
        {/* Accessible, static fallback only if WebGL is unavailable. */}
        <div className="dw-fallback font-display font-black uppercase text-yolk text-center leading-[.8] text-[27vw]" aria-hidden="true">{text}</div>
        <canvas ref={solidRef} className="w-full h-full block pointer-events-none" style={{ opacity: 0 }} aria-hidden="true" />
        <div ref={host} className="absolute inset-0 pointer-events-none" aria-hidden="true" data-testid="canvas-wordmark-particles" />
      </div>
      <div className="dw-rule" aria-hidden="true"><span>Mormac Packaging</span><span>Balcatta · Western Australia</span></div>
    </div>
  );
}
