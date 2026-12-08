import { useEffect, useRef } from 'react';
import type { Flute } from './FluteLab';

// This drawing does not use React during animation: no component reconciliation,
// layout or style recalculation is added to the page's scroll work.
export function FluteCanvas({ f, active, reduced }: { f: Flute; active: boolean; reduced: boolean }) {
  const host = useRef<HTMLCanvasElement>(null);
  const wake = useRef<() => void>(() => {});
  const latest = useRef({ f, active, reduced });
  latest.current = { f, active, reduced };
  useEffect(() => wake.current(), [f, active, reduced]);

  useEffect(() => {
    const canvas = host.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const target = () => {
      const selected = latest.current.f;
      return { th: selected.double ? 3 * 14 : selected.mm * 14, wave: selected.double ? 14 : selected.wave, dbl: selected.double ? 1 : 0 };
    };
    const start = target();
    let current = { ...start };
    let rad1 = 0;
    let rad2 = 0;
    let raf = 0, last = 0, frame = 0, W = 1, H = 1, running = false;
    const styles = getComputedStyle(document.documentElement);
    const ink = `hsl(${styles.getPropertyValue('--ink')})`;
    const paper = `hsl(${styles.getPropertyValue('--paper')})`;
    const yolk = `hsl(${styles.getPropertyValue('--yolk')})`;
    const steel = `hsl(${styles.getPropertyValue('--steel')} / .35)`;

    const resize = () => {
      const pr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
      canvas.width = Math.round(W * pr); canvas.height = Math.round(H * pr);
      requestDraw();
    };
    const wave = (y: number, th: number, spacing: number, rad: number) => {
      const amp = Math.max(th - 8, 2);
      ctx.beginPath();
      for (let x = 0; x <= 640; x += 3) {
        const yy = y + 4 + amp / 2 - Math.cos((x / spacing) * Math.PI + rad) * amp / 2;
        if (!x) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    };
    const path = (points: number[][], fill: string) => {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke();
    };
    const draw = () => {
      ctx.setTransform(canvas.width / 860, 0, 0, canvas.height / 280, 0, -60 * canvas.height / 280);
      ctx.clearRect(-10, 60, 860, 280);
      ctx.strokeStyle = `hsl(${styles.getPropertyValue('--paper')} / .07)`;
      ctx.lineWidth = .6;
      for (let x = -10; x < 850; x += 20) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 340); ctx.stroke(); }
      for (let y = 60; y <= 340; y += 20) { ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(850, y); ctx.stroke(); }
      const th2 = 4 * 14 * current.dbl;
      const total = current.th + th2, top = 200 - total / 2, bot = top + total;
      path([[0, top], [90, top - 54], [730, top - 54], [640, top]], paper);
      ctx.strokeStyle = `hsl(${styles.getPropertyValue('--ink')} / .12)`; ctx.lineWidth = 1;
      for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 48 + 20, top); ctx.lineTo(i * 48 + 110, top - 54); ctx.stroke(); }
      path([[640, top], [730, top - 54], [730, bot - 54], [640, bot]], steel);
      ctx.fillStyle = yolk; ctx.fillRect(0, top, 640, total);
      wave(top, current.th, current.wave, rad1);
      ctx.fillStyle = ink; ctx.fillRect(0, top + current.th - 4, 640, 4);
      if (current.dbl > .01) {
        ctx.globalAlpha = current.dbl;
        wave(top + current.th - 4, th2 + 4, 22, rad2);
        ctx.fillRect(0, top + current.th + th2 - 4, 640, 4);
        ctx.globalAlpha = 1;
      }
      ctx.fillRect(0, top, 640, 4);
      ctx.fillStyle = ink;
      ctx.fillRect(768, 110, 4, 300);
      ctx.fillRect(730, top - 64, 52, 10);
      ctx.fillRect(730, bot - 54, 52, 10);
      ctx.strokeStyle = ink; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(800, top - 54); ctx.lineTo(800, bot - 54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(794, top - 54); ctx.lineTo(806, top - 54); ctx.moveTo(794, bot - 54); ctx.lineTo(806, bot - 54); ctx.stroke();
      const selected = latest.current.f;
      ctx.font = '10px "Geist Mono", monospace';
      ctx.fillStyle = `hsl(${styles.getPropertyValue('--mist')})`;
      ctx.fillText(`LINER / FLUTED MEDIUM / LINER${selected.double ? ' / MEDIUM / LINER' : ''}`, 0, 330);
      ctx.textAlign = 'right'; ctx.fillText(`DWG ${selected.k}-${String(selected.mm).replace('.', '')}`, 850, 330); ctx.textAlign = 'left';
    };
    function requestDraw() { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); }
    const loop = (now: number) => {
      raf = 0;
      const { active, reduced } = latest.current;
      if (!active || reduced || document.hidden) { running = false; return; }
      const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60; last = now;
      const tgt = target();
      const k = 1 - Math.exp(-dt * 7);
      current.th += (tgt.th - current.th) * k;
      current.wave += (tgt.wave - current.wave) * k;
      current.dbl += (tgt.dbl - current.dbl) * k;
      rad1 = (rad1 + (dt * 26 / current.wave) * Math.PI) % (Math.PI * 2);
      rad2 = (rad2 + (dt * 26 / 22) * Math.PI) % (Math.PI * 2);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const startFlow = () => {
      const { active, reduced } = latest.current;
      if (active && !reduced && !document.hidden && !running) {
        running = true; last = 0; raf = requestAnimationFrame(loop);
      } else if (!active || reduced || document.hidden) {
        running = false; cancelAnimationFrame(raf); raf = 0;
        if (reduced) { current = target(); requestDraw(); }
      }
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
    const onVisibility = () => { startFlow(); if (document.hidden) requestDraw(); };
    document.addEventListener('visibilitychange', onVisibility);
    wake.current = startFlow;
    startFlow();
    return () => {
      wake.current = () => {};
      cancelAnimationFrame(raf); cancelAnimationFrame(frame);
      ro.disconnect(); document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={host} className="block w-full h-auto mt-2 aspect-[860/280]" role="img" aria-label={`${f.k} flute cross-section, ${f.mm.toFixed(f.double ? 0 : 1)} millimetres`} />;
}
