import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useInView } from './useInView';

gsap.registerPlugin(ScrollTrigger);

const D = import.meta.env.BASE_URL + 'brand/';
export type Machine = { name: string; img: string };

export function MachineLine({ machines, tel }: { machines: Machine[]; tel: string }) {
  const [a, setA] = useState(0);
  const { ref, seen, vis } = useInView<HTMLElement>();
  const ruleRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLSpanElement>(null);
  const m = machines[a];
  const N = machines.length;
  const pct = (a / (N - 1)) * 100;

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 88%', end: 'top 44%', scrub: 0.7 } },
        );
      }
      if (bridgeRef.current) {
        gsap.fromTo(
          bridgeRef.current,
          { scaleX: 0.15 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 86%', end: 'top 42%', scrub: 0.7 } },
        );
      }
      gsap.fromTo(
        '[data-ml-head]',
        { y: 24, opacity: 0.4 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'top 46%', scrub: 0.7 } },
      );
    }, ref);
    return () => mm.revert();
  }, [ref]);

  const pick = (i: number, focus = false) => {
    setA(i);
    if (focus) document.getElementById('ml-row-' + i)?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowRight') {
      e.preventDefault();
      pick((a + 1) % N, true);
    } else if (k === 'ArrowUp' || k === 'ArrowLeft') {
      e.preventDefault();
      pick((a + N - 1) % N, true);
    } else if (k === 'Home') {
      e.preventDefault();
      pick(0, true);
    } else if (k === 'End') {
      e.preventDefault();
      pick(N - 1, true);
    }
  };

  return (
    <section
      id="machines"
      ref={ref}
      className={`ml relative overflow-hidden bg-paper text-ink ${seen ? 'in' : ''} ${vis ? '' : 'paused'}`}
    >
      <div className="relative max-w-[1500px] mx-auto px-5 sm:px-8 md:px-10 lg:px-16 py-16 sm:py-20 md:py-24">
        {/* Top architectural hairline bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 pb-4 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.22em] text-steel">
          <p className="text-ink">
            <span className="inline-block w-2 h-2 bg-yolk border border-ink mr-3 align-middle" />
            (Machinery) · {String(N).padStart(2, '0')} systems
          </p>
          <p>
            Italy <span ref={bridgeRef} className="inline-block w-8 h-px bg-ink/40 align-middle mx-2 origin-left will-change-transform" /> Balcatta, WA
          </p>
          <div ref={ruleRef} className="absolute inset-x-0 bottom-0 h-px bg-ink/20 origin-left will-change-transform" />
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 mt-8 sm:mt-9 items-start">
          {/* Left column: Headline + copy + desktop sticky preview card */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col">
            <div data-ml-head className="will-change-transform">
              <h2 className="font-display font-black uppercase text-[13.5vw] sm:text-[9vw] md:text-[7.5vw] lg:text-[4.8vw] leading-[0.95] tracking-tight">
                <span className="block py-[0.02em]">Made in</span>
                <span className="block py-[0.02em]">Italy.</span>
                <span className="block py-[0.02em]"><span className="ml-outline">Run in</span></span>
                <span className="block py-[0.02em]"><span className="ml-outline">Perth.</span></span>
              </h2>

              <p className="mt-5 text-[14px] sm:text-[14.5px] leading-relaxed text-ink/80 max-w-md">
                Designed to work round the clock without disruption — from entry level hand operated machines right up to fully automatic production lines. We can modify machines to suit your product size, speed requirements or technical specifications.
              </p>
            </div>

            {/* Desktop sticky preview card (hidden on mobile where rows expand inline) */}
            <div className="hidden lg:block mt-6 w-full max-w-[400px] rounded-[20px] border border-ink/15 bg-white p-4 shadow-[0_24px_60px_-34px_hsl(var(--ink)/0.28)]">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-steel pb-2.5 border-b border-ink/10">
                <span className="tabular-nums">Station {String(a + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-yolk ring-1 ring-ink/30" />
                  Balcatta demo
                </span>
              </div>

              <div className="relative h-[190px] w-full flex items-center justify-center p-3 bg-white overflow-hidden">
                <img
                  key={m.name}
                  src={D + m.img}
                  alt={m.name}
                  className="ml-shot max-h-full max-w-full w-auto h-auto object-contain"
                  data-testid="img-machine-active"
                />
              </div>

              <div className="pt-3 border-t border-ink/10">
                <div className="flex items-baseline justify-between gap-3">
                  <p
                    key={'n' + a}
                    className="num-roll font-display font-black uppercase text-2xl leading-none text-ink"
                    data-testid="text-machine-active"
                  >
                    {m.name}
                  </p>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-steel">Italian build</span>
                </div>
                <div className="relative mt-3 h-[3px] w-full bg-ink/10 overflow-hidden rounded-full">
                  <div
                    className="absolute inset-y-0 left-0 bg-yolk transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] origin-left w-full"
                    style={{ transform: `scaleX(${((a + 1) / N).toFixed(4)})` }}
                  />
                </div>
              </div>
            </div>

            <a
              href={tel}
              className="hidden lg:inline-flex ml-cta group mt-8 self-start items-center gap-3 h-12 rounded-full bg-ink text-paper pl-6 pr-2 text-sm font-medium"
              data-testid="link-book-demo"
            >
              Book a warehouse demo
              <span className="h-8 w-8 rounded-full bg-yolk text-ink grid place-items-center transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          </div>

          {/* Right column: 9-machine editorial index (desktop hover/click + mobile inline accordion preview) */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-steel pb-3 border-b-2 border-ink">
              <span>Machine range</span>
              <span className="lg:hidden">Tap to preview</span>
              <span className="hidden lg:inline">Select to preview</span>
            </div>

            <ol
              data-ml-list
              role="listbox"
              aria-label="Packaging machines"
              aria-activedescendant={'ml-row-' + a}
              onKeyDown={onKey}
              className="divide-y divide-ink/15 border-b border-ink/20"
            >
              {machines.map((mc, i) => {
                const isActive = i === a;
                return (
                  <li
                    key={mc.name}
                    id={'ml-row-' + i}
                    role="option"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') setA(i); }}
                    onFocus={() => setA(i)}
                    onClick={() => setA(i)}
                    className={`group relative cursor-pointer outline-none transition-colors duration-300 ${
                      isActive ? 'bg-ink text-paper' : 'hover:bg-ink/[0.03] text-ink'
                    }`}
                    data-testid={`row-machine-${i}`}
                  >
                    <div className="py-3.5 md:py-4 px-3 md:px-5 flex items-center gap-4 md:gap-6">
                      <span className={`font-mono text-[11px] w-7 tabular-nums transition-colors duration-300 ${isActive ? 'text-yolk' : 'text-steel'}`}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display font-extrabold uppercase text-2xl sm:text-3xl md:text-[2rem] leading-none">
                        {mc.name}
                      </span>
                      <span className="ml-auto flex items-center gap-2">
                        <span
                          className={`hidden lg:inline font-mono text-[10px] uppercase tracking-[0.2em] transition-opacity duration-300 ${
                            isActive ? 'text-paper/80 opacity-100' : 'text-steel opacity-50 group-hover:opacity-90'
                          }`}
                        >
                          {isActive ? 'Viewing' : 'Inspect'}
                        </span>
                        <ChevronDown
                          className={`lg:hidden h-4 w-4 transition-transform duration-300 ${
                            isActive ? 'rotate-180 text-yolk' : 'text-steel'
                          }`}
                        />
                      </span>
                    </div>

                    {/* Mobile-only inline expandable preview card right inside the active row */}
                    <div
                      className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(.22,1,.36,1)] ${
                        isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-3 pb-4 pt-1">
                          <div className="rounded-[16px] bg-white p-3.5 text-ink border border-paper/15 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.45)]">
                            <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.18em] text-steel pb-2 border-b border-ink/10">
                              <span className="tabular-nums">Station {String(i + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
                              <span className="inline-flex items-center gap-1.5 text-ink">
                                <span className="h-1.5 w-1.5 rounded-full bg-yolk ring-1 ring-ink/30" />
                                Italian build
                              </span>
                            </div>
                            <div className="h-[168px] w-full flex items-center justify-center p-2.5 bg-white">
                              <img
                                src={D + mc.img}
                                alt={mc.name}
                                loading="lazy"
                                className="max-h-full max-w-full w-auto h-auto object-contain"
                                data-testid={`img-machine-mobile-${i}`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Mobile CTA placed cleanly below the accordion list */}
            <a
              href={tel}
              className="lg:hidden group mt-6 self-start inline-flex items-center gap-3 h-11 rounded-full bg-ink text-paper pl-5 pr-1.5 text-[13.5px] font-medium"
              data-testid="link-book-demo-mobile"
            >
              Book a warehouse demo
              <span className="h-8 w-8 rounded-full bg-yolk text-ink grid place-items-center transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>

            {/* Slim line indicator */}
            <div className="mt-5 flex items-center gap-4">
              <div className="relative flex-1 h-px bg-ink/15">
                <span
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-2.5 w-2.5 bg-yolk border border-ink transition-[left] duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
                  style={{ left: `${pct}%` }}
                />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel tabular-nums">
                {String(a + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
              </span>
            </div>

            <p className="mt-5 text-[13.5px] leading-relaxed text-ink/70">
              Also: shrink wrap machines, tunnels, orbital wrappers, auto baggers, mail baggers, vacuum packers and metal detectors.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
