import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useInView, useReduced } from './useInView';
import { FluteCanvas } from './FluteCanvas';

gsap.registerPlugin(ScrollTrigger);

export type Flute = { k: string; mm: number; wave: number; double: boolean };
export type Carton = { name: string; dims: string };

function IsoCarton({ dims, k }: { dims: string; k: number }) {
  const [l, w, h] = dims.split('×').map((s) => Number(s.trim()));
  const sc = 0.32, c = 0.866, s = 0.5;
  const cx = ((l - w) * c * sc) / 2;
  const cy = (((l + w) * s - h) * sc) / 2;
  const P = (x: number, y: number, z: number) => [((x - z) * c * sc - cx).toFixed(1), ((x + z) * s * sc - y * sc - cy).toFixed(1)].join(' ');
  return (
    <svg key={k} viewBox="-135 -120 270 240" className="fl-iso w-full h-full" aria-hidden="true">
      <path d={`M${P(0, 0, w)}L${P(l, 0, w)}L${P(l, h, w)}L${P(0, h, w)}Z`} fill="hsl(var(--paper))" stroke="hsl(var(--ink))" strokeWidth="1.4" />
      <path d={`M${P(l, 0, 0)}L${P(l, 0, w)}L${P(l, h, w)}L${P(l, h, 0)}Z`} fill="hsl(var(--fog))" stroke="hsl(var(--ink))" strokeWidth="1.4" />
      <path d={`M${P(0, h, 0)}L${P(l, h, 0)}L${P(l, h, w)}L${P(0, h, w)}Z`} fill="hsl(var(--yolk))" stroke="hsl(var(--ink))" strokeWidth="1.4" />
      <path d={`M${P(l / 2, h, 0)}L${P(l / 2, h, w)}`} stroke="hsl(var(--ink))" strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  );
}

export function FluteLab({ flutes, cartons }: { flutes: Flute[]; cartons: Carton[] }) {
  const [sel, setSel] = useState(1);
  const [ct, setCt] = useState(0);
  const reduced = useReduced();
  const { ref, seen, vis } = useInView<HTMLElement>('0px');
  const ruleRef = useRef<HTMLDivElement>(null);
  const benchRef = useRef<HTMLDivElement>(null);
  const isoRef = useRef<HTMLDivElement>(null);
  const f = flutes[sel];

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 88%', end: 'top 42%', scrub: 0.75 } },
        );
      }
      gsap.fromTo(
        '[data-fl-head]',
        { y: 34, opacity: 0.35 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'top 42%', scrub: 0.75 } },
      );
      if (benchRef.current) {
        gsap.fromTo(
          benchRef.current,
          { y: 42, scale: 0.975 },
          { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: benchRef.current, start: 'top 94%', end: 'top 46%', scrub: 0.8 } },
        );
      }
      gsap.fromTo(
        '[data-fl-row]',
        { y: 22, opacity: 0.35 },
        { y: 0, opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '[data-fl-rows]', start: 'top 92%', end: 'top 48%', scrub: 0.75 } },
      );
    }, ref);
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      if (isoRef.current) {
        gsap.fromTo(
          isoRef.current,
          { y: 34 },
          { y: -16, ease: 'none', scrollTrigger: { trigger: isoRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.85 } },
        );
      }
    }, ref);
    return () => mm.revert();
  }, [ref]);

  const onKey = (e: KeyboardEvent) => {
    const n = flutes.length;
    let i = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (sel + 1) % n;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (sel + n - 1) % n;
    if (e.key === 'Home') i = 0;
    if (e.key === 'End') i = n - 1;
    if (i < 0) return;
    e.preventDefault(); setSel(i); document.getElementById('flute-tab-' + i)?.focus();
  };
  const mmTxt = f.mm.toFixed(f.double ? 0 : 1);

  return (
    <section id="cartons" ref={ref} className={`fl relative overflow-hidden bg-ink text-paper ${seen ? 'in' : ''}`}>
      <div className="relative max-w-[1600px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 py-16 sm:py-20 md:py-28">
        <div className="ml-rev relative flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.2em] sm:tracking-[0.22em] text-mist">
          <p><span className="inline-block w-2 h-2 bg-yolk mr-3 align-middle" />Material specification / corrugated board</p>
          <p>Section A–A · relative thickness</p>
          <div ref={ruleRef} className="absolute inset-x-0 bottom-0 h-px bg-paper/20 origin-left will-change-transform" />
        </div>

        <div data-fl-head className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 mt-8 sm:mt-10 items-end will-change-transform">
          <h2 className="lg:col-span-7 font-display font-black uppercase text-[14vw] sm:text-[10vw] md:text-[8vw] leading-[0.88] md:leading-[0.82]">
            <span className="mask-line ml-line"><span>Know your</span></span>
            <span className="mask-line ml-line"><span className="text-yolk">flute.</span></span>
          </h2>
          <p className="ml-rev lg:col-span-5 max-w-md text-[14px] sm:text-[14.5px] leading-relaxed text-paper/70">Standard cartons are stocked; custom sized cartons can be made to specification and thickness (minimum order quantity applies). Stock-standard thickness is B flute.</p>
        </div>

        {/* specimen bench */}
        <div ref={benchRef} className="ml-rev mt-10 sm:mt-12 grid lg:grid-cols-12 gap-0 border border-paper/20 will-change-transform">
          <div role="tablist" aria-label="Cardboard flute thickness" onKeyDown={onKey} className="lg:col-span-3 grid grid-cols-4 lg:grid-cols-1 border-b lg:border-b-0 lg:border-r border-paper/20">
            {flutes.map((x, i) => (
              <button
                key={x.k}
                id={`flute-tab-${i}`}
                role="tab"
                aria-selected={i === sel}
                tabIndex={i === sel ? 0 : -1}
                aria-controls="flute-panel"
                onClick={() => setSel(i)}
                className={`fl-tab relative min-h-[72px] sm:min-h-[84px] lg:min-h-[104px] px-2 sm:px-3 lg:px-7 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-1 border-r lg:border-r-0 last:border-r-0 lg:border-b lg:last:border-b-0 border-paper/15 outline-none ${i === sel ? 'on' : ''}`}
                data-testid={`button-flute-${x.k}`}
              >
                <span className="font-display font-black text-3xl sm:text-4xl lg:text-6xl leading-none">{x.k}</span>
                <span className="font-mono text-[10.5px] sm:text-[11px] tabular-nums opacity-70">{x.mm.toFixed(x.double ? 0 : 1)} mm</span>
                {x.k === 'B' && <span className="hidden lg:block absolute right-7 bottom-3 font-mono text-[8.5px] uppercase tracking-[0.16em] opacity-70">Stock standard</span>}
              </button>
            ))}
          </div>

          <div id="flute-panel" role="tabpanel" aria-labelledby={`flute-tab-${sel}`} className="lg:col-span-9 relative p-4 sm:p-6 md:p-8 fl-bench">
            <div className="flex items-baseline gap-3 sm:gap-4" aria-live="polite">
              <p key={f.k} className="num-roll font-display font-black text-[18vw] sm:text-[13vw] md:text-[10vw] leading-[0.85] text-yolk" data-testid="text-flute-mm">{mmTxt}<span className="text-[0.26em] font-mono font-medium text-mist ml-2">MM</span></p>
              <span className="font-display font-extrabold uppercase text-xl sm:text-2xl md:text-3xl text-paper/70">{f.k} flute</span>
            </div>
            <FluteCanvas f={f} active={vis} reduced={reduced} />
          </div>
        </div>

        {/* stock cartons */}
        <div className="mt-10 sm:mt-12 grid lg:grid-cols-12 gap-8">
          <div ref={isoRef} className="ml-rev lg:col-span-4 relative aspect-[4/3] lg:aspect-auto border border-paper/20 p-4 will-change-transform">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">Drawn to scale · mm</p>
            <div className="absolute inset-6 top-10"><IsoCarton dims={cartons[ct].dims} k={ct} /></div>
          </div>
          <div data-fl-rows className="lg:col-span-8">
            <div className="flex justify-between gap-2 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-mist pb-3 border-b border-paper/20"><span>Stock cartons</span><span>Examples · packs of 25 · mm</span></div>
            {cartons.map((c, i) => (
              <button
                key={c.name}
                data-fl-row
                type="button"
                onClick={() => setCt(i)}
                onFocus={() => setCt(i)}
                aria-pressed={i === ct}
                style={{ ['--d' as string]: `${i * 70}ms` }}
                className={`fl-row w-full text-left py-4 sm:py-5 grid grid-cols-[auto_1fr_auto] gap-3 sm:gap-4 items-center border-b border-paper/15 outline-none will-change-transform ${i === ct ? 'on' : ''}`}
                data-testid={`row-carton-${i}`}
              >
                <span className="font-mono text-[10px] text-mist">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display font-extrabold uppercase text-xl sm:text-2xl md:text-3xl leading-none fl-row-t">{c.name}</span>
                <span className="font-mono text-[11px] sm:text-[12.5px] tabular-nums whitespace-nowrap">{c.dims}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
