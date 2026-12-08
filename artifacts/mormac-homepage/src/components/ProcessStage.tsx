import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReduced } from './useInView';

gsap.registerPlugin(ScrollTrigger);

export type ProcessStep = {
  n: string;
  nav: string;
  title: string;
  tag: string;
  copy: string;
  facts: { label: string; value: string }[];
  bars: number[];
};

const NODE_POS = [0, 0.28, 0.56, 0.84];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    n: '01',
    nav: 'CALL THE TEAM',
    title: 'Call the team',
    tag: 'BALCATTA · WA 6021',
    copy: 'Based in Balcatta, our team gives expert advice on packaging supplies, cartons and machinery — from everyday despatch consumables to full production lines.',
    facts: [
      { label: 'DIRECT LINE', value: '08 9240 1945' },
      { label: 'EXPERIENCE', value: '30 Years' },
      { label: 'CERTIFIED', value: 'ISO 9001' },
    ],
    bars: [0.22, 0.64, 0.24, 0.68, 0.22, 0.72, 0.26, 0.76, 0.24, 0.66, 0.28, 0.74, 0.24, 0.78, 0.26, 0.70, 0.24, 0.82, 0.28, 0.76, 0.26, 0.80, 0.28, 0.86],
  },
  {
    n: '02',
    nav: 'SEE IT RUN',
    title: 'See it run',
    tag: 'WAREHOUSE DEMO',
    copy: 'Visit our Balcatta warehouse for a hands-on machine demonstration. Test Italian-made wrappers, sealers and strappers on your own product before committing.',
    facts: [
      { label: 'SHOWROOM', value: 'Balcatta' },
      { label: 'ORIGIN', value: 'Italian' },
      { label: 'RANGE', value: 'Hand → Auto' },
    ],
    bars: [0.58, 0.24, 0.76, 0.28, 0.84, 0.30, 0.72, 0.26, 0.86, 0.28, 0.78, 0.24, 0.88, 0.32, 0.74, 0.26, 0.82, 0.28, 0.90, 0.30, 0.76, 0.26, 0.84, 0.32],
  },
  {
    n: '03',
    nav: 'MADE TO SUIT',
    title: 'Made to suit',
    tag: 'CUSTOM SPEC',
    copy: 'We modify packaging machinery to suit your product size, speed requirements or technical specifications, and supply custom-sized cartons to your required flute thickness.',
    facts: [
      { label: 'MACHINERY', value: 'Modified' },
      { label: 'FLUTES', value: 'E · B · C · B/C' },
      { label: 'CARTONS', value: 'Stock & Custom' },
    ],
    bars: [0.34, 0.82, 0.44, 0.76, 0.30, 0.88, 0.40, 0.72, 0.36, 0.92, 0.42, 0.78, 0.32, 0.86, 0.46, 0.74, 0.38, 0.90, 0.44, 0.80, 0.34, 0.84, 0.40, 0.88],
  },
  {
    n: '04',
    nav: 'DELIVERED',
    title: 'Delivered',
    tag: 'PERTH METRO · AUSTRALIA WIDE',
    copy: 'Same-day and next-day delivery across Perth metro from our Balcatta warehouse, with reliable dispatch of packaging supplies and machinery Australia wide.',
    facts: [
      { label: 'PERTH METRO', value: 'Same / Next Day' },
      { label: 'COVERAGE', value: 'Australia Wide' },
      { label: 'DISPATCH', value: 'Direct WA' },
    ],
    bars: [0.74, 0.36, 0.84, 0.38, 0.78, 0.34, 0.88, 0.40, 0.82, 0.36, 0.90, 0.42, 0.84, 0.38, 0.92, 0.40, 0.86, 0.38, 0.94, 0.42, 0.88, 0.40, 0.92, 0.44],
  },
];

function BarEqualizer({ bars, reduced }: { bars: number[]; reduced: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hoverIdx = useRef<number>(-1);
  const barsRef = useRef(bars);
  barsRef.current = bars;

  const paint = () => {
    const idx = hoverIdx.current;
    const heights = barsRef.current;
    for (let i = 0; i < heights.length; i++) {
      const el = barRefs.current[i];
      if (!el) continue;
      let h = heights[i];
      if (idx >= 0) {
        const d = Math.abs(i - idx);
        if (d < 4.5) {
          const prox = Math.max(0, 1 - d / 4.5);
          const ease = prox * prox;
          h = Math.min(1, h + ease * 0.22);
          const alpha = 0.2 + ease * 0.8;
          el.style.backgroundColor = `hsl(var(--yolk) / ${alpha.toFixed(3)})`;
        } else {
          el.style.backgroundColor = 'hsl(var(--paper) / 0.16)';
        }
      } else {
        el.style.backgroundColor = i % 2 === 1 ? 'hsl(var(--paper) / 0.22)' : 'hsl(var(--paper) / 0.14)';
      }
      el.style.transform = `scaleY(${h.toFixed(3)})`;
    }
  };

  useEffect(() => {
    paint();
  }, [bars]);

  const onMove = (clientX: number) => {
    if (reduced) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const t = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    hoverIdx.current = Math.floor(t * barsRef.current.length);
    paint();
  };

  const onLeave = () => {
    hoverIdx.current = -1;
    paint();
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={(e) => onMove(e.clientX)}
      onPointerDown={(e) => onMove(e.clientX)}
      onPointerLeave={onLeave}
      className="relative h-20 md:h-22 w-full flex items-end gap-[5px] sm:gap-2 pb-2 border-b border-paper/15 cursor-crosshair select-none touch-pan-y"
      aria-hidden="true"
    >
      {bars.map((h, i) => (
        <span
          key={i}
          ref={(el) => { barRefs.current[i] = el; }}
          className="flex-1 h-full origin-bottom transition-[transform,background-color] duration-300 ease-out [will-change:transform]"
          style={{
            transform: `scaleY(${h})`,
            backgroundColor: i % 2 === 1 ? 'hsl(var(--paper) / 0.22)' : 'hsl(var(--paper) / 0.14)',
          }}
        />
      ))}
    </div>
  );
}

export function ProcessStage({ footer }: { footer?: ReactNode }) {
  const [active, setActive] = useState(0);
  const [ripple, setRipple] = useState<{ node: number; key: number }>({ node: -1, key: 0 });
  const reduced = useReduced();
  const runwayRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);

  const setRail = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${clamped})`;
    if (headRef.current) headRef.current.style.left = `${clamped * 100}%`;
  };

  const stepFromProgress = (p: number) => {
    for (let i = NODE_POS.length - 1; i >= 0; i--) {
      if (p >= NODE_POS[i] - 0.015) return i;
    }
    return 0;
  };

  useLayoutEffect(() => {
    const el = runwayRef.current;
    if (!el) return;
    if (reduced) {
      setRail(NODE_POS[activeRef.current]);
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-ps-stage]',
        { y: 34, opacity: 0.55 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 20%', scrub: 0.8 } },
      );
    }, runwayRef);

    mm.add('(min-width: 768px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          setRail(self.progress);
          const next = stepFromProgress(self.progress);
          if (next !== activeRef.current) {
            const prev = activeRef.current;
            const crossedNode = next > prev ? next : prev;
            activeRef.current = next;
            setActive(next);
            setRipple((r) => ({ node: crossedNode, key: r.key + 1 }));
          }
        },
      });
      triggerRef.current = st;
      setRail(st.progress);
      return () => {
        triggerRef.current = null;
        st.kill();
      };
    });

    mm.add('(max-width: 767px)', () => {
      triggerRef.current = null;
      setRail(NODE_POS[activeRef.current]);
    });

    return () => mm.revert();
  }, [reduced]);

  const selectStep = (i: number) => {
    const st = triggerRef.current;
    if (st && !reduced) {
      const targetProgress = i === PROCESS_STEPS.length - 1 ? 0.96 : NODE_POS[i] + 0.015;
      const y = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: y, behavior: 'smooth' });
      return;
    }
    activeRef.current = i;
    setActive(i);
    setRipple((r) => ({ node: i, key: r.key + 1 }));
    setRail(i === PROCESS_STEPS.length - 1 ? 1 : NODE_POS[i]);
  };

  const step = PROCESS_STEPS[active];

  return (
    <section
      ref={runwayRef}
      id="process"
      aria-label="From call to dock"
      className={`relative ${reduced ? '' : 'md:h-[290vh]'} bg-paper`}
    >
      <div className="md:sticky md:top-0 md:h-[100dvh] flex flex-col">
        <div data-ps-stage className="ps flex-1 min-h-0 flex flex-col justify-between px-5 md:px-10 lg:px-16 pt-24 pb-10 md:pt-24 md:pb-10 lg:pt-28 lg:pb-12 text-paper overflow-hidden will-change-transform">
        {/* Top header row */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-yolk">
            From call to dock
          </span>
          <span className="font-mono text-[11px] tracking-[0.24em] text-mist tabular-nums" data-testid="text-step-counter">
            {step.n} / 0{PROCESS_STEPS.length}
          </span>
        </div>

        {/* Scrubbed horizontal rail */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto my-6 md:my-0">
          {/* Desktop / tablet rail track */}
          <div className="hidden md:block relative pt-3 pb-9">
            <div className="relative h-px w-full bg-paper/15">
              <div
                ref={fillRef}
                className="absolute inset-y-0 left-0 w-full bg-yolk origin-left [will-change:transform]"
                style={{ transform: 'scaleX(0)' }}
              />
              <div
                ref={headRef}
                className="ps-head absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-yolk pointer-events-none"
                style={{ left: '0%' }}
              />
            </div>

            {PROCESS_STEPS.map((s, i) => {
              const reached = i <= active;
              const isCurrent = i === active;
              return (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => selectStep(i)}
                  style={{ left: `${NODE_POS[i] * 100}%` }}
                  className="group absolute top-3 text-left outline-none focus-visible:ring-1 focus-visible:ring-yolk"
                  data-testid={`button-step-${i}`}
                >
                  <span className="relative block -translate-x-1/2 -translate-y-1/2 h-3 w-3">
                    {ripple.node === i && (
                      <span
                        key={`${s.n}-${ripple.key}`}
                        className="ps-ripple absolute inset-0 rounded-full border border-yolk/80 pointer-events-none"
                      />
                    )}
                    <span
                      className={`block h-full w-full rounded-full transition-colors duration-300 ${
                        reached
                          ? 'bg-yolk'
                          : 'bg-[hsl(247_18%_9%)] border border-paper/35 group-hover:border-paper/70'
                      }`}
                    />
                  </span>
                  <span
                    className={`block mt-3 font-mono text-[10.5px] uppercase tracking-[0.2em] whitespace-nowrap transition-colors duration-300 ${
                      isCurrent ? 'text-paper' : reached ? 'text-mist/85' : 'text-mist/45 group-hover:text-paper/80'
                    }`}
                  >
                    {s.n} {s.nav}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile step selector */}
          <div className="grid grid-cols-2 gap-2 md:hidden">
            {PROCESS_STEPS.map((s, i) => (
              <button
                key={s.n}
                type="button"
                onClick={() => selectStep(i)}
                className={`px-3 py-2.5 text-left font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors ${
                  i === active
                    ? 'border-yolk bg-yolk/10 text-paper'
                    : 'border-paper/15 text-mist/70'
                }`}
                data-testid={`button-step-mobile-${i}`}
              >
                <span className={i === active ? 'text-yolk mr-1.5' : 'text-mist/50 mr-1.5'}>{s.n}</span>
                {s.nav}
              </button>
            ))}
          </div>
        </div>

        {/* Main two-column editorial stage */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-12 items-end">
          {/* Left: Giant ghost numeral + bold title + yellow tag */}
          <div className="md:col-span-5">
            <div key={`head-${step.n}`} className="ps-enter">
              <span className="block font-display font-black text-[clamp(5.2rem,9.5vw,8.5rem)] leading-[0.82] tracking-tight text-paper/[0.11] select-none tabular-nums">
                {step.n}
              </span>
              <h2 className="mt-1 font-display font-black text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.96] tracking-tight text-paper">
                {step.title}
              </h2>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-yolk">
                {step.tag}
              </p>
            </div>
          </div>

          {/* Right: Editorial copy + interactive 24-bar telemetry + 3 verified facts */}
          <div className="md:col-span-7 flex flex-col justify-end">
            <div className="min-h-[5.2rem] md:min-h-[4.5rem] flex items-end mb-5">
              <p
                key={`copy-${step.n}`}
                className="ps-enter text-[16px] md:text-[19px] leading-[1.46] text-paper/85 max-w-[540px]"
              >
                {step.copy}
              </p>
            </div>

            <BarEqualizer bars={step.bars} reduced={reduced} />

            <div key={`facts-${step.n}`} className="ps-enter grid grid-cols-3 gap-4 sm:gap-8 pt-4">
              {step.facts.map((fact) => (
                <div key={fact.label}>
                  <span className="block font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.2em] text-mist/70">
                    {fact.label}
                  </span>
                  <span className="block mt-1.5 font-display font-bold text-lg sm:text-2xl text-paper leading-tight tabular-nums">
                    {fact.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
        {footer && <div className="shrink-0 bg-paper">{footer}</div>}
      </div>
    </section>
  );
}
