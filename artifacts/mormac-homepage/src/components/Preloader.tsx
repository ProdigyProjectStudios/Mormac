import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CubeMark } from './Logo';

// The one-time assembly: dust gathers face by face into the M-cube (yellow top last),
// snaps to the crisp vector mark, counter hits 100, curtain wipes up.
type Pt = { x: number; y: number; sx: number; sy: number; d: number; c: number };

function samplePolyline(pts: number[][], n: number, out: Pt[], delay: number, c: number) {
  const segs: { a: number[]; b: number[]; l: number }[] = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push({ a: pts[i], b: pts[i + 1], l }); tot += l; }
  for (let i = 0; i < n; i++) {
    let t = Math.random() * tot; let s = segs[0];
    for (const sg of segs) { if (t <= sg.l) { s = sg; break; } t -= sg.l; }
    const k = t / s.l;
    const x = s.a[0] + (s.b[0] - s.a[0]) * k + (Math.random() - 0.5) * 6;
    const y = s.a[1] + (s.b[1] - s.a[1]) * k + (Math.random() - 0.5) * 6;
    out.push({ x, y, sx: 0, sy: 0, d: delay + Math.random() * 0.25, c });
  }
}

export function Preloader({ onDone, reduced }: { onDone: () => void; reduced: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (reduced) { doneRef.current(); return; }
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const S = Math.min(window.innerWidth * 0.36, 180);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = S * pr; cv.height = S * 1.08 * pr;
    cv.style.width = `${S}px`; cv.style.height = `${S * 1.08}px`;
    const sc = (S / 100) * pr;

    const pts: Pt[] = [];
    samplePolyline([[8, 78], [8, 30], [50, 66]], 260, pts, 0, 0); // left face
    samplePolyline([[8, 78], [50, 102]], 120, pts, 0.1, 0);
    samplePolyline([[50, 66], [92, 30], [92, 78]], 260, pts, 0.35, 0); // right face
    samplePolyline([[50, 102], [92, 78]], 120, pts, 0.45, 0);
    for (let i = 0; i < 520; i++) { // yellow top, last
      const u = Math.random(), v = Math.random();
      const x = 50 + (u - v) * 42, y = 30 + (u + v - 1) * 24;
      pts.push({ x, y, sx: 0, sy: 0, d: 0.75 + Math.random() * 0.3, c: 1 });
    }
    for (const p of pts) {
      const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 90;
      p.sx = 50 + Math.cos(a) * r; p.sy = 54 + Math.sin(a) * r;
    }

    const st = { t: 0 };
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of pts) {
        const k = Math.min(Math.max((st.t - p.d) / 0.9, 0), 1);
        const e = 1 - Math.pow(1 - k, 4);
        const ang = (1 - e) * 2.2;
        const dx = p.sx - p.x, dy = p.sy - p.y;
        const rx = Math.cos(ang) * dx - Math.sin(ang) * dy, ry = Math.sin(ang) * dx + Math.cos(ang) * dy;
        const x = p.x + rx * (1 - e), y = p.y + ry * (1 - e);
        ctx.globalAlpha = 0.15 + e * 0.85;
        ctx.fillStyle = p.c ? '#fed000' : '#f2efe6';
        const s = (p.c ? 1.6 : 1.4) * pr;
        ctx.fillRect(x * sc, y * sc, s, s);
      }
    };

    const tl = gsap.timeline();
    tl.to(st, { t: 2.0, duration: 1.9, ease: 'none', onUpdate: draw })
      .to({}, { duration: 0.0, onComplete: () => { cv.style.opacity = '0'; if (mark.current) mark.current.style.opacity = '1'; } })
      .to(mark.current, { scale: 1.04, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' })
      .to(root.current, { yPercent: -100, duration: 0.9, ease: 'expo.inOut', delay: 0.25, onStart: () => doneRef.current() });

    const c = { v: 0 };
    gsap.to(c, { v: 100, duration: 2.15, ease: 'power2.inOut', onUpdate: () => {
      setCount(Math.round(c.v));
      if (fill.current) fill.current.style.clipPath = `inset(${100 - c.v}% 0 0 0)`;
    } });
    // failsafe: never let the intro block the page (e.g. throttled or hidden iframe)
    const bail = window.setTimeout(() => {
      if (root.current) root.current.style.display = 'none';
      doneRef.current();
    }, 5000);
    return () => { tl.kill(); window.clearTimeout(bail); };
  }, [reduced]);

  if (reduced) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-ink text-paper flex flex-col items-center justify-center" data-testid="preloader">
      <div className="relative" style={{ width: 'min(36vw,180px)', aspectRatio: '100/108' }}>
        <canvas ref={canvas} className="absolute inset-0 transition-none" />
        <div ref={mark} className="absolute inset-0 opacity-0">
          <CubeMark className="w-full h-full" stroke="hsl(var(--paper))" />
        </div>
      </div>
      <div className="relative mt-10 font-display font-black uppercase leading-none tracking-wide text-[13vw] md:text-[7vw]">
        <span className="text-paper/10">Mormac</span>
        <div ref={fill} className="absolute inset-0 text-yolk" style={{ clipPath: 'inset(100% 0 0 0)' }}>Mormac</div>
      </div>
      <div className="absolute bottom-6 left-6 right-6 flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-mist">
        <span>Balcatta, WA</span>
        <span data-testid="text-preload-count">{String(count).padStart(3, '0')}</span>
      </div>
    </div>
  );
}
