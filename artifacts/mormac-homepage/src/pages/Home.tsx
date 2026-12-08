import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock, Menu, Phone, Search, X, MapPin, Mail, ArrowRight } from 'lucide-react';
import { ParticleStage } from '@/components/ParticleStage';
import { Preloader } from '@/components/Preloader';
import { CubeMark, Wordmark } from '@/components/Logo';
import { DustWordmark } from '@/components/DustWordmark';
import { SHAPES } from '@/lib/shapes';
import { ServiceRecord } from '@/components/ServiceRecord';
import { MachineLine } from '@/components/MachineLine';
import { FluteLab } from '@/components/FluteLab';
import { ProcessStage } from '@/components/ProcessStage';
import { CategoryDrawer, type CategoryItem, type EnquiryTopic } from '@/components/CategoryDrawer';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const B = import.meta.env.BASE_URL + 'brand/';
const D = B;
const PHONE = '(08) 9240 1945';
const TEL = 'tel:+61892401945';

let lenisRef: Lenis | null = null;
function go(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef) lenisRef.scrollTo(el, { offset: -20, duration: 1.6 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setR(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return r;
}

/* ---------------- content (all from docs/source-content.md) ---------------- */
const BEST = [
  {
    n: '01', title: 'Shrink Film', img: 'best-shrink-film.jpg',
    body: 'We have been supplying Western Australia with quality shrink wrap packaging solutions for the past 20 years. From tamper evident seals for food to automotive parts in heat shrink packaging. We can provide an economical, versatile and reliable solution for retail and distribution.',
    tag: "Perth's Shrink Packing Specialist",
  },
  {
    n: '02', title: 'Machinery', img: 'best-machinery.jpg',
    body: 'The right machine can make packaging a breeze. Our range of reliable packaging making machinery is manufactured in Italy and is designed to work round the clock without disruption. We can offer entry level hand operated machines right up to fully automatic production lines.',
    tag: 'Manufactured in Italy',
  },
  {
    n: '03', title: 'Packaging Supplies', img: 'best-supplies.jpg',
    body: 'We carry a comprehensive range of packaging consumables and accessories to assist in every day operation and make any job easier. From boxes, bags and bottle sleeves to bubble wrap, tapes, strapping and perforated seal bands. We offer all kinds of consumables for despatch, washroom, office and factory floor.',
    tag: 'If you wrap it, pack it or strap it, we have it',
  },
];

const CATS: CategoryItem[] = [
  {
    name: 'Packaging',
    img: 'cat-packaging.jpg',
    sub: 'Packaging Bags · Void Fill · Cardboard Products · Adhesives',
    tag: 'Stocked in Balcatta',
    blurb: 'General packing materials stocked in Balcatta for retail, despatch and distribution across WA and Australia wide.',
    items: ['Packaging bags & plastic bags', 'Cardboard boxes & stock cartons', 'Bubble wrap & protective foam', 'Void fill products', 'Adhesives & specialty packaging', 'Bottle sleeves'],
    topic: 'General supplies',
  },
  {
    name: 'Tapes',
    img: 'cat-tapes.jpg',
    sub: 'Tapes for despatch and the factory floor',
    tag: 'Despatch & factory floor',
    blurb: 'Reliable packaging tapes and adhesives for everyday carton sealing, despatch rooms and factory floor lines.',
    items: ['Carton sealing & packing tapes', 'Despatch & warehouse tapes', 'Factory floor adhesives', 'Trusted brands including Stylus, Vibac & Hystick'],
    topic: 'General supplies',
  },
  {
    name: 'Films',
    img: 'cat-films.jpg',
    sub: 'Shrink film · Stretch film',
    tag: "Perth's Shrink Packing Specialist",
    blurb: 'Supplying Western Australia with quality heat shrink wrap and stretch film solutions for the past 20 years.',
    items: ['Heat shrink film for retail & distribution', 'Stretch film for pallet wrapping', 'Tamper evident seals for food', 'Perforated shrink bands & bottle sleeves', 'Automotive & industrial heat shrink packaging'],
    topic: 'Shrink film',
  },
  {
    name: 'Strapping',
    img: 'cat-strapping.jpg',
    sub: 'Strapping and perforated seal bands',
    tag: 'Pallet & bundle security',
    blurb: 'Strapping consumables, accessories and perforated seal bands — supported alongside our Italian strapping machinery.',
    items: ['Strapping rolls & consumables', 'Perforated seal bands', 'Strapping accessories for despatch', 'Matched with Mormac strapping machines'],
    topic: 'General supplies',
  },
  {
    name: 'Hygiene',
    img: 'cat-hygiene.jpg',
    sub: 'Consumables for the washroom',
    tag: 'Washroom & workplace',
    blurb: 'Everyday washroom and workplace hygiene consumables supplied conveniently alongside your regular packaging order.',
    items: ['Washroom consumables', 'Workplace & office essentials', 'Factory floor hygiene supplies'],
    topic: 'General supplies',
  },
  {
    name: 'Warehouse Items',
    img: 'cat-warehouse.jpg',
    sub: 'Every-day warehouse consumables',
    tag: 'Everyday despatch',
    blurb: 'Comprehensive packaging consumables and accessories to assist in everyday operation and make any job easier.',
    items: ['Despatch room consumables & accessories', 'Factory floor & office supplies', 'Stocked locally in Balcatta WA', 'Same-day & next-day Perth metro delivery'],
    topic: 'General supplies',
  },
  {
    name: 'Packaging Machines',
    img: 'cat-machines.jpg',
    sub: 'Manufactured in Italy',
    tag: 'Manufactured in Italy',
    blurb: 'Italian-made packaging machinery designed to work round the clock, from hand-operated units up to fully automatic production lines — modified to suit your spec.',
    items: ['Pallet wrappers & bundle wrappers', 'Heat sealers, bag sealers & L-bar sealers', 'Flow wrappers & hood wrappers', 'Carton sealing & strapping machines', 'Shrink tunnels, auto baggers, vacuum packers & metal detectors'],
    topic: 'Machinery demo',
    jumpTo: 'machines',
  },
  {
    name: 'Sale Items',
    img: '',
    sub: 'Ask the team what is on sale',
    tag: 'Warehouse specials',
    blurb: 'Call or message our Balcatta team to check current stock specials across packaging supplies and machinery.',
    items: ['Current stock specials in Balcatta', 'Direct wholesale distributor pricing', 'Same-day Perth metro & Australia-wide dispatch'],
    topic: 'General supplies',
  },
];

const TOPICS: { label: EnquiryTopic; placeholder: string }[] = [
  { label: 'Shrink film', placeholder: 'Tell us what you are shrink-wrapping, film type or tamper-evident seal needs...' },
  { label: 'Machinery demo', placeholder: 'Product dimensions, speed requirements, or which Italian machine you want to see run...' },
  { label: 'Custom cartons', placeholder: 'Carton dimensions (L × W × H mm), flute thickness (E / B / C / B-C), and approximate quantity...' },
  { label: 'General supplies', placeholder: 'Boxes, bags, bubble wrap, tapes, strapping, or washroom & warehouse consumables...' },
];

const MACHINES = [
  { name: 'Heat Sealers', img: 'machine-heat-sealer.jpg' },
  { name: 'Bundle Wrappers', img: 'machine-bundle-wrapper.jpg' },
  { name: 'Pallet Wrappers', img: 'machine-pallet-wrapper.jpg' },
  { name: 'Flow Wrappers', img: 'machine-flow-wrapper.jpg' },
  { name: 'Carton Sealing', img: 'machine-carton-sealing.jpg' },
  { name: 'Strapping Machines', img: 'machine-strapping.jpg' },
  { name: 'Bag Sealers', img: 'machine-bag-sealer.jpg' },
  { name: 'Hood Wrappers', img: 'machine-hood-wrapper.jpg' },
  { name: 'L Bar Sealers', img: 'machine-l-bar.jpg' },
];

const FLUTES = [
  { k: 'E', mm: 2.0, wave: 9, double: false },
  { k: 'B', mm: 3.0, wave: 14, double: false },
  { k: 'C', mm: 4.0, wave: 22, double: false },
  { k: 'B/C', mm: 7.0, wave: 0, double: true },
];

const CARTONS = [
  { name: 'Small Brown Cube', dims: '150 × 150 × 150' },
  { name: 'Small White Shipping carton', dims: '300 × 150 × 160' },
  { name: 'White A4 Standard', dims: '305 × 215 × 305' },
  { name: 'White A3 Low', dims: '425 × 300 × 254' },
];

const LOGOS = ['brand-polycell.png', 'brand-vibac.jpg', 'brand-stylus.png', 'brand-awc.png', 'brand-smipack.png', 'brand-venus.png', 'brand-cryovac.webp', 'brand-packline.png', 'brand-rosche.png', 'brand-pkg.png'];
const TEXT_BRANDS = ['ABC Distributors', 'Pac-King', 'Hystick', 'Duragrip', 'Doc'];


/* ---------------- header + search ---------------- */
const SEARCH_ITEMS = [
  ...CATS.map((c) => ({ label: c.name, kind: 'Category', target: 'range' })),
  ...MACHINES.map((m) => ({ label: m.name, kind: 'Machine', target: 'machines' })),
  ...['Shrink Film', 'Stretch Film', 'Cartons', 'Void Fill', 'Bubble Wrap', 'Bottle Sleeves', 'Tamper Evident Seals', 'Perforated Shrink Bands'].map((l) => ({ label: l, kind: 'Product', target: l === 'Cartons' ? 'cartons' : 'best' })),
  { label: 'Flute thickness guide', kind: 'Guide', target: 'cartons' },
  { label: 'Contact & address', kind: 'Visit', target: 'contact' },
];

const NAV_LINKS = [
  ['best', 'What we do'],
  ['range', 'One-stop shop'],
  ['machines', 'Machines'],
  ['cartons', 'Cartons'],
  ['process', 'How it works'],
  ['contact', 'Contact'],
] as const;

function Header({ ready }: { ready: boolean }) {
  const [compact, setCompact] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const f = () => {
      const y = window.scrollY;
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 160;
      setCompact(y > 90);
      setShowMobileMenu(y > 24 && !nearBottom);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', f, { passive: true });
    return () => {
      window.removeEventListener('scroll', f);
      window.removeEventListener('resize', f);
    };
  }, []);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        if (progressBar.current) progressBar.current.style.transform = `scaleX(${s.progress.toFixed(4)})`;
      },
    });
    return () => st.kill();
  }, []);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 250); }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); setMenuOpen(false); }
      if (e.key === '/' && !open && !menuOpen && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, menuOpen]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return SEARCH_ITEMS.slice(0, 6);
    return SEARCH_ITEMS.filter((i) => i.label.toLowerCase().includes(s)).slice(0, 8);
  }, [q]);

  const openSearch = () => { setMenuOpen(false); setOpen(true); };
  const toggleMenu = () => { setOpen(false); setMenuOpen((v) => !v); };

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-50 transition-[opacity,transform] duration-700 ${ready ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="fixed top-0 inset-x-0 h-[2px] z-[70] pointer-events-none bg-ink/[0.06]">
          <div ref={progressBar} className="h-full w-full bg-yolk origin-left will-change-transform" style={{ transform: 'scaleX(0)' }} />
        </div>
        <div className="relative z-[65] mx-auto flex items-center gap-2 sm:gap-3 px-3 sm:px-4 md:px-8 pt-3 md:pt-4">
          <button onClick={() => { setMenuOpen(false); go('top'); }} className="relative h-10 sm:h-11 flex items-center rounded-full bg-paper/85 backdrop-blur-md pl-1.5 sm:pl-2 pr-2.5 sm:pr-3 border border-ink/10" data-testid="link-home" aria-label="Mormac Packaging, back to top">
            <CubeMark className="h-7 w-7 sm:h-8 sm:w-8 text-ink" />
            <span className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(.7,0,.2,1)] ${compact ? 'max-w-0 opacity-0' : 'max-w-[140px] opacity-100'}`}>
              <span className="block pl-2 leading-none text-left">
                <span className="block font-display font-black text-[18px] sm:text-[20px] tracking-wide">MORMAC</span>
                <span className="block font-display font-extrabold text-[8.5px] sm:text-[9.5px] tracking-[0.34em] text-steel">PACKAGING</span>
              </span>
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 h-11 rounded-full bg-paper/85 backdrop-blur-md border border-ink/10 px-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            {[['best', 'What we do'], ['range', 'Range'], ['machines', 'Machines'], ['cartons', 'Cartons'], ['contact', 'Contact']].map(([id, l]) => (
              <button key={id} onClick={() => go(id)} className="px-3 py-2 rounded-full hover:bg-ink hover:text-paper transition-colors" data-testid={`link-nav-${id}`}>{l}</button>
            ))}
          </nav>

          <div className="flex-1" />

          <button onClick={openSearch} className="h-10 w-10 sm:w-auto sm:h-11 flex items-center justify-center sm:justify-start gap-2 rounded-full bg-paper/85 backdrop-blur-md border border-ink/10 sm:px-4 text-[13px] hover:border-ink/40 transition-colors" data-testid="button-open-search" aria-label="Find in the range">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Find in the range</span>
            <kbd className="hidden md:inline font-mono text-[10px] rounded border border-ink/20 px-1.5 text-steel">/</kbd>
          </button>
          <a href={TEL} className={`h-10 w-10 sm:w-auto sm:h-11 flex items-center justify-center gap-2 rounded-full bg-yolk text-ink font-medium transition-all duration-500 ${compact ? 'sm:px-3.5' : 'sm:px-5'}`} data-testid="link-call-header" aria-label={`Call ${PHONE}`}>
            <Phone className="h-4 w-4" />
            <span className={`overflow-hidden whitespace-nowrap transition-all duration-500 ${compact ? 'max-w-0' : 'max-w-[160px]'} hidden sm:inline-block`}>{PHONE}</span>
          </a>
        </div>
      </header>

      {/* Bottom-left floating thumb-zone menu trigger — fades in on first scroll and fades back out at the bottom of the page */}
      <button
        type="button"
        onClick={toggleMenu}
        data-testid="button-mobile-menu"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        className={`lg:hidden fixed left-4 bottom-[max(1.1rem,env(safe-area-inset-bottom))] z-[92] h-11 rounded-full pl-3.5 pr-4 flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] border transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] active:scale-95 ${
          ready && (showMobileMenu || menuOpen)
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 translate-y-5 scale-95 pointer-events-none'
        } ${
          menuOpen
            ? 'bg-yolk text-ink border-yolk shadow-[0_14px_36px_-10px_hsl(var(--yolk)/0.55)]'
            : 'bg-ink/92 text-paper border-paper/15 backdrop-blur-md shadow-[0_16px_38px_-12px_rgba(0,0,0,0.5)]'
        }`}
      >
        <span className="relative h-4 w-4 grid place-items-center">
          <Menu className={`h-4 w-4 absolute transition-all duration-300 ${menuOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100 text-yolk'}`} />
          <X className={`h-4 w-4 absolute transition-all duration-300 ${menuOpen ? 'opacity-100 rotate-0 scale-100 text-ink' : 'opacity-0 -rotate-90 scale-75'}`} />
        </span>
        <span>{menuOpen ? 'Close' : 'Menu'}</span>
      </button>

      {/* Full-screen editorial navigation expanding radially from the bottom-left corner */}
      <div
        data-lenis-prevent={menuOpen ? '' : undefined}
        data-lenis-prevent-wheel={menuOpen ? '' : undefined}
        data-lenis-prevent-touch={menuOpen ? '' : undefined}
        aria-hidden={!menuOpen}
        data-testid="nav-mobile-sheet"
        style={{
          clipPath: menuOpen
            ? 'circle(155% at 44px calc(100% - 38px))'
            : 'circle(0% at 44px calc(100% - 38px))',
        }}
        className={`lg:hidden fixed inset-0 z-[90] bg-[#14161b] text-paper overflow-hidden flex flex-col justify-between transition-[clip-path] duration-700 ease-[cubic-bezier(.76,0,.24,1)] ${
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Subtle volumetric warm-gold bloom from the bottom-left origin */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(75% 55% at 10% 95%, hsl(45 96% 54% / 0.16) 0%, hsl(38 82% 42% / 0.06) 40%, transparent 72%)',
          }}
        />
        <CubeMark className="absolute -right-14 -top-10 w-64 h-64 text-paper/[0.04] [&>polygon]:fill-yolk/[0.07] pointer-events-none" />

        {/* Top bar inside full-screen menu */}
        <div
          className={`relative z-10 flex items-center justify-between px-6 pt-6 pb-4 border-b border-paper/10 transition-all duration-500 ${
            menuOpen ? 'opacity-100 translate-y-0 delay-200' : 'opacity-0 -translate-y-3 delay-0'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CubeMark className="h-7 w-7 text-paper" />
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-mist">Navigation</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-yolk">06 sections</span>
        </div>

        {/* Giant editorial staggered links */}
        <nav aria-label="Mobile navigation" className="relative z-10 flex-1 flex flex-col justify-center px-6 py-4">
          <ol className="divide-y divide-paper/[0.09]">
            {NAV_LINKS.map(([id, label], idx) => (
              <li key={id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => { setMenuOpen(false); go(id); }}
                  data-testid={`link-mobile-nav-${id}`}
                  style={{ transitionDelay: menuOpen ? `${140 + idx * 45}ms` : '0ms' }}
                  className={`group w-full py-3.5 flex items-center justify-between text-left transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                    menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
                  }`}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[11px] text-yolk tabular-nums w-6">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display font-black uppercase text-[11vw] sm:text-[46px] leading-[0.94] tracking-tight text-paper group-active:text-yolk transition-colors">
                      {label}
                    </span>
                  </span>
                  <span className="h-9 w-9 rounded-full border border-paper/15 grid place-items-center text-mist group-active:bg-yolk group-active:text-ink group-active:border-yolk transition-colors">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Bottom-right warehouse info (leaves bottom-left completely clear for the Close pill) */}
        <div
          className={`relative z-10 px-6 pb-[max(1.35rem,env(safe-area-inset-bottom))] pt-4 border-t border-paper/10 flex items-end justify-end text-right transition-all duration-500 ${
            menuOpen ? 'opacity-100 translate-y-0 delay-300' : 'opacity-0 translate-y-4 delay-0'
          }`}
        >
          <div className="space-y-0.5">
            <a href={TEL} className="block font-display font-black text-2xl leading-none text-yolk tracking-wide">
              {PHONE}
            </a>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-mist">
              U8/89 Erindale Rd, Balcatta WA
            </p>
          </div>
        </div>
      </div>

      {/* assist pill → full-width bar */}
      <div className={`fixed inset-x-0 top-0 z-[60] px-3 md:px-8 pt-3 transition-all duration-500 ease-[cubic-bezier(.7,0,.2,1)] ${open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-6 pointer-events-none'}`}>
        <div className="mx-auto max-w-4xl rounded-[28px] bg-ink text-paper shadow-[0_30px_80px_-20px_hsl(var(--ink)/.6)] overflow-hidden">
          <div className="flex items-center gap-3 px-5 h-16">
            <Search className="h-5 w-5 text-yolk" />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Films, cartons, pallet wrappers..." className="flex-1 bg-transparent outline-none text-lg placeholder:text-mist/60" data-testid="input-search" />
            <button onClick={() => { setOpen(false); setQ(''); }} className="h-9 w-9 grid place-items-center rounded-full hover:bg-paper/10" data-testid="button-close-search" aria-label="Close search"><X className="h-4 w-4" /></button>
          </div>
          <ul data-lenis-prevent data-lenis-prevent-wheel data-lenis-prevent-touch className="border-t border-paper/10 py-2 max-h-[60vh] overflow-auto">
            {results.length === 0 && (
              <li className="px-5 py-6 text-mist text-sm">Nothing by that name here. Call {PHONE} — if you wrap it, pack it or strap it, the team will know.</li>
            )}
            {results.map((r, i) => (
              <li key={r.label + i}>
                <button onClick={() => { setOpen(false); setQ(''); go(r.target); }} className="w-full flex items-center justify-between px-5 py-3 hover:bg-paper/5 group" data-testid={`button-search-result-${i}`}>
                  <span className="text-[15px]">{r.label}</span>
                  <span className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-mist">
                    {r.kind}<ArrowRight className="h-3.5 w-3.5 text-yolk -translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[55] transition-[background-color,backdrop-filter] duration-300 ${
          open ? 'bg-ink/35 backdrop-blur-[3px] pointer-events-auto' : 'bg-ink/0 backdrop-blur-0 pointer-events-none'
        }`}
      />
    </>
  );
}

/* ---------------- hero ---------------- */
function Hero({ ready, reduced }: { ready: boolean; reduced: boolean }) {
  const scatter = useRef(0);
  const [shape, setShape] = useState(0);
  const [nextSignal, setNextSignal] = useState(0);
  const sec = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-line] > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.09, delay: 0.15 });
      gsap.from('[data-hero-fade]', { opacity: 0, y: 14, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.6 });
      ScrollTrigger.create({
        trigger: sec.current, start: 'top top', end: 'bottom top',
        onUpdate: (s) => { scatter.current = s.progress; },
      });
      gsap.to('[data-hero-copy]', { yPercent: -18, opacity: 0.18, ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top top', end: 'bottom top', scrub: 0.55 } });
    }, sec);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="top" ref={sec} className="relative h-[100svh] overflow-hidden flex flex-col lg:block">
      {/* warehouse light */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(60% 70% at 72% 40%, hsl(45 40% 98%), transparent 70%), linear-gradient(180deg, hsl(var(--paper)), hsl(200 14% 88%))' }} />
      <div className="absolute right-[8%] top-0 h-full w-[38%] pointer-events-none opacity-60" style={{ background: 'linear-gradient(180deg, hsl(48 80% 92% / .7), transparent 75%)', clipPath: 'polygon(30% 0, 70% 0, 100% 100%, 0 100%)' }} />

      {/* Copy: top on mobile & portrait tablet, vertically centered inside single viewport on desktop */}
      <div data-hero-copy className="relative z-10 flex flex-col justify-start lg:justify-center lg:h-[100svh] px-5 sm:px-8 md:px-10 lg:px-16 pt-20 sm:pt-24 lg:pt-20 pb-2 lg:pb-12 max-w-[1500px] shrink-0 pointer-events-none">
        <p data-hero-fade className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-steel mb-2.5 sm:mb-5 lg:mb-5">Balcatta, Western Australia — 30 years</p>
        <h1 className="font-display font-black uppercase leading-[0.86] lg:leading-[0.84] tracking-[-0.005em] text-[13.5vw] sm:text-[11vw] md:text-[9.5vw] lg:text-[clamp(62px,min(7.5vw,12.4vh),126px)] max-w-[11ch]">
          <span data-hero-line className="mask-line"><span>Perth's</span></span>
          <span data-hero-line className="mask-line"><span>packaging</span></span>
          <span data-hero-line className="mask-line"><span className="text-steel/90">supplies <span className="text-ink">&amp;</span></span></span>
          <span data-hero-line className="mask-line"><span className="whitespace-nowrap">machinery<span className="hidden lg:inline-block w-[0.24em] h-[0.24em] bg-yolk ml-[0.07em] align-baseline" /></span></span>
          <span data-hero-line className="mask-line"><span className="text-[0.48em] tracking-[0.02em] text-steel">specialists</span></span>
        </h1>
        <div data-hero-fade className="mt-4 sm:mt-6 lg:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3 pointer-events-auto">
          <button onClick={() => go('range')} className="group h-10 sm:h-12 rounded-full bg-ink text-paper pl-4 sm:pl-6 pr-1.5 sm:pr-2 flex items-center gap-2.5 sm:gap-3 text-[13px] sm:text-[14px]" data-testid="button-hero-range">
            See the range
            <span className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-yolk text-ink grid place-items-center transition-transform group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
          </button>
          <a href={TEL} className="h-10 sm:h-12 rounded-full border border-ink/25 px-4 sm:px-6 flex items-center gap-2 text-[13px] sm:text-[14px] hover:bg-ink/5" data-testid="link-hero-call">
            <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {PHONE}
          </a>
        </div>
      </div>

      {/* Particles + object caption: fills exact remaining viewport height on mobile, full single screen on desktop */}
      <div className="relative flex-1 min-h-0 lg:static">
        <ParticleStage scatterRef={scatter} onShape={setShape} nextSignal={nextSignal} reduced={reduced} className="absolute inset-x-0 top-0 bottom-10 lg:inset-y-0 lg:left-[30%] lg:right-0 lg:h-full" />

        <button
          type="button"
          onClick={() => setNextSignal((n) => n + 1)}
          data-hero-fade
          className="group absolute z-10 right-5 sm:right-8 md:right-10 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 lg:bottom-8 text-right font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.2em] cursor-pointer"
          aria-label="Next 3D object"
        >
          <div className="flex items-center justify-end gap-2 text-steel">
            <span>{String(shape + 1).padStart(2, '0')}</span>
            <span className="w-10 h-px bg-ink/25 relative overflow-hidden">
              <span
                className="absolute inset-y-0 left-0 bg-yolk w-full origin-left transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
                style={{ transform: `scaleX(${((shape + 1) / SHAPES.length).toFixed(4)})` }}
              />
            </span>
            <span>{String(SHAPES.length).padStart(2, '0')}</span>
          </div>
          <div key={'l' + shape} className="mt-1 text-ink text-[11px] sm:text-[12px] animate-in fade-in slide-in-from-bottom-1 duration-700" data-testid="text-hero-object">{SHAPES[shape].label}</div>
          <div key={'n' + shape} className="text-steel normal-case tracking-normal font-sans text-[11px] sm:text-[12px] animate-in fade-in duration-1000">{SHAPES[shape].note}</div>
        </button>
      </div>

      <div className="absolute z-10 left-1/2 -translate-x-1/2 bottom-4 hidden lg:flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-steel">
        <span>Scroll</span><span className="h-8 w-px bg-ink/30" />
      </div>
    </section>
  );
}

/* ---------------- intro statement ---------------- */
function Intro() {
  const ref = useRef<HTMLElement>(null);
  const text = 'Based in Balcatta, we stock an extensive range of packaging consumables and machinery — from films, tapes, and strapping through to pallet wrappers, strapping machines, and carton sealers.';
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-w]', { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 58%', scrub: 0.5 } });
      gsap.fromTo('[data-intro-meta]', { y: 30 }, { y: -24, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.85 } });
      gsap.fromTo('[data-intro-foot]', { y: 38, opacity: 0.18 }, { y: 0, opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '[data-intro-foot-wrap]', start: 'top 94%', end: 'top 58%', scrub: 0.75 } });
    }, ref);
    return () => mm.revert();
  }, []);
  return (
    <section ref={ref} className="relative px-5 sm:px-8 md:px-10 lg:px-16 py-16 sm:py-24 md:py-36 lg:py-44">
      <div className="grid md:grid-cols-12 gap-6 md:gap-8 max-w-[1500px]">
        <div data-intro-meta className="md:col-span-3 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] text-steel space-y-1.5 sm:space-y-2 will-change-transform">
          <p>(About)</p>
          <p className="text-ink">Mormac Packaging</p>
          <p>U8/89 Erindale Road<br />Balcatta WA 6021</p>
        </div>
        <p className="md:col-span-9 font-display font-bold uppercase leading-[1.14] md:leading-[1.16] text-[8.5vw] sm:text-[6.2vw] md:text-[4.6vw]" data-testid="text-intro">
          {text.split(' ').map((w, i) => {
            const match = w.match(/^([a-zA-Z]+)(.*)$/);
            const word = match ? match[1] : w;
            const punct = match ? match[2] : '';
            const hi = /^(films|tapes|strapping|machinery)$/i.test(word);
            return (
              <span key={i} data-w className="inline-block mr-[0.22em]">
                {hi ? (
                  <>
                    <span className="text-ink border-b-[2px] md:border-b-[3px] border-yolk pb-[0.04em]">{word}</span>
                    {punct}
                  </>
                ) : (
                  w
                )}
              </span>
            );
          })}
        </p>
      </div>
      <div data-intro-foot-wrap className="mt-10 sm:mt-14 md:mt-24 md:ml-[25%] grid sm:grid-cols-2 gap-5 sm:gap-6 max-w-[900px] text-[14.5px] sm:text-[15px] leading-relaxed text-ink/75">
        <p data-intro-foot className="will-change-transform">Same-day and next-day delivery available across Perth metro. From our office in Perth, we can deliver direct to you, wherever you are located in the country.</p>
        <p data-intro-foot className="will-change-transform">It's our aim to be your one-stop shop for packaging supplies, machinery and much more — whether you need packing boxes, bags, bubble wrap, shrink wrap or machinery.</p>
      </div>
    </section>
  );
}

/* ---------------- marquee band ---------------- */
function Band() {
  const ref = useRef<HTMLDivElement>(null);
  const row = ['If you wrap it', 'pack it', 'or strap it', 'we have it'];
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-band-shift]',
        { xPercent: 0 },
        { xPercent: -6, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.85 } },
      );
    }, ref);
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} className="relative bg-yolk text-ink overflow-hidden py-3 sm:py-3.5 md:py-4 border-y border-ink/20" aria-label="If you wrap it, pack it or strap it, we have it">
      <div data-band-shift className="will-change-transform">
        <div className="marquee-track flex w-max items-center">
          {[0, 1].map((k) => (
            <div key={k} className="flex items-center shrink-0">
              {[...row, ...row].map((t, i) => (
                <span key={i} className="flex items-center font-display font-black uppercase tracking-[0.04em] text-[24px] sm:text-[28px] md:text-[34px] lg:text-[40px] leading-none">
                  <span>{t}</span>
                  <CubeMark className="h-[17px] w-[17px] sm:h-[19px] sm:w-[19px] md:h-[22px] md:w-[22px] mx-6 sm:mx-8 md:mx-10 text-ink [&>polygon]:fill-paper" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- what we do best: sleek sticky index + smooth parallax gallery cards ---------------- */
function Best() {
  const ref = useRef<HTMLElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-best-head]',
        { y: 30, opacity: 0.35 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'top 38%', scrub: 0.8 } },
      );
      gsap.fromTo(
        '[data-best-mob-card]',
        { y: 36, opacity: 0.45 },
        { y: 0, opacity: 1, stagger: 0.14, ease: 'none', scrollTrigger: { trigger: '[data-best-mob-list]', start: 'top 92%', end: 'bottom 78%', scrub: 0.75 } },
      );
    }, ref);
    mm.add('(min-width: 768px)', () => {
      // Continuous vertical progress indicator synced 1:1 with section scroll
      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          if (progressBar.current) {
            progressBar.current.style.transform = `scaleY(${(0.06 + s.progress * 0.94).toFixed(4)})`;
          }
        },
      });

      // Each card activates smoothly at viewport center + gentle inner photo parallax (no aggressive scale pop)
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        ScrollTrigger.create({
          trigger: card,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => setActive(i),
          onEnterBack: () => setActive(i),
        });

        const img = imgRefs.current[i];
        if (img && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          gsap.fromTo(
            img,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            },
          );
        }
      });
    }, ref);
    return () => mm.revert();
  }, []);

  const scrollToDiscipline = (i: number) => {
    setActive(i);
    cardRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const item = BEST[active];
  return (
    <section id="best" ref={ref} className="relative bg-ink text-paper">
      {/* Subtle top-edge feather under the floating navbar so scrolling cards dissolve cleanly */}
      <div className="hidden md:block sticky top-0 z-20 h-20 -mb-20 bg-gradient-to-b from-ink via-ink/75 to-transparent pointer-events-none" />

      {/* desktop & tablet: sticky editorial index + naturally scrolling right showcase */}
      <div className="hidden md:grid grid-cols-12 gap-10 lg:gap-14 px-8 md:px-10 lg:px-16 items-start">
        <div className="col-span-5 sticky top-0 h-[100dvh] flex flex-col justify-between pt-24 pb-10 z-10">
          <div data-best-head className="border-b border-paper/12 pb-5 will-change-transform">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-mist/85 mb-2.5">Index — 03 disciplines</p>
            <h2 className="font-display font-black uppercase text-[4.6vw] lg:text-[4.4vw] leading-[0.86] tracking-[-0.01em]">What we do best</h2>
          </div>

          <div className="my-auto py-6">
            <div className="flex gap-5 items-stretch">
              {/* Precision vertical progress rail aligned to the 3 disciplines */}
              <div className="relative w-[2px] rounded-full bg-paper/12 shrink-0 overflow-hidden my-2">
                <div
                  ref={progressBar}
                  className="absolute inset-0 bg-yolk origin-top will-change-transform"
                  style={{ transform: 'scaleY(0.06)' }}
                />
              </div>

              <ul className="flex-1 min-w-0 divide-y divide-paper/[0.07]">
                {BEST.map((b, i) => {
                  const isAct = i === active;
                  return (
                    <li key={b.n}>
                      <button
                        type="button"
                        onClick={() => scrollToDiscipline(i)}
                        className={`group relative w-full text-left flex items-center gap-3.5 py-3 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] cursor-pointer ${
                          isAct ? 'text-paper translate-x-1.5' : 'text-paper/28 hover:text-paper/60'
                        }`}
                      >
                        <span className={`font-mono text-[10.5px] tracking-[0.22em] transition-colors duration-500 ${isAct ? 'text-yolk' : 'text-paper/30 group-hover:text-paper/55'}`}>
                          {b.n}
                        </span>
                        <span className="font-display font-black uppercase text-[3vw] lg:text-[2.85vw] leading-none">
                          {b.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Smooth crossfading description copy (no sudden text jump) */}
            <div className="mt-6 pl-6 grid max-w-md">
              {BEST.map((b, i) => (
                <p
                  key={b.n}
                  data-testid={i === active ? 'text-best-body' : undefined}
                  aria-hidden={i !== active}
                  className={`[grid-area:1/1] text-[13.5px] lg:text-[14px] leading-[1.68] text-paper/72 transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                    i === active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  {b.body}
                </p>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-paper/10 pt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-mist/80">
            <span className="tabular-nums text-paper">{item.n} / 03</span>
            <span className="transition-opacity duration-500">{item.tag}</span>
          </div>
        </div>

        <div className="col-span-7 pt-24 pb-28 space-y-12 lg:space-y-16">
          {BEST.map((b, i) => {
            const isAct = i === active;
            return (
              <article
                key={b.n}
                ref={(el) => { cardRefs.current[i] = el; }}
                onClick={() => scrollToDiscipline(i)}
                className={`relative aspect-[16/10] rounded-[24px] lg:rounded-[28px] overflow-hidden bg-ink cursor-pointer transition-[opacity,box-shadow] duration-700 ease-out ${
                  isAct
                    ? 'opacity-100 ring-1 ring-paper/18 shadow-[0_26px_60px_-30px_rgba(0,0,0,0.7)]'
                    : 'opacity-72 ring-1 ring-paper/[0.07] hover:opacity-90'
                }`}
              >
                <div className="duo photo-soft-desk absolute inset-0">
                  <img
                    ref={(el) => { imgRefs.current[i] = el; }}
                    src={D + b.img}
                    alt={b.title}
                    loading="lazy"
                    className="will-change-transform"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent z-[3] pointer-events-none" />
                <div className="absolute left-5 bottom-5 right-5 lg:left-6 lg:bottom-6 lg:right-6 flex items-end justify-between gap-4 z-[4]">
                  <span className="rounded-full bg-ink/80 text-paper/95 border border-paper/15 px-3.5 py-1.5 lg:px-4 lg:py-1.5 font-mono text-[9.5px] lg:text-[10px] uppercase tracking-[0.2em]">
                    {b.tag}
                  </span>
                  <span className="font-display font-black text-paper/90 text-[3.8vw] lg:text-[3.4vw] leading-none tracking-tight">
                    {b.n}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* mobile */}
      <div className="md:hidden px-5 sm:px-8 py-16 sm:py-20">
        <div data-best-head className="border-b border-paper/15 pb-4 will-change-transform">
          <h2 className="font-display font-black uppercase text-[13vw] sm:text-[9vw] leading-[0.88]">What we<br />do best</h2>
        </div>
        <div data-best-mob-list className="space-y-12 pt-8">
          {BEST.map((b) => (
            <article key={b.n} data-best-mob-card className="will-change-transform">
              <div className="duo aspect-[4/3] rounded-[20px] relative">
                <img src={D + b.img} alt={b.title} loading="lazy" />
                <span className="absolute left-3.5 bottom-3.5 rounded-full bg-ink/90 text-paper px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em]">{b.tag}</span>
              </div>
              <div className="mt-4 flex items-baseline gap-3"><span className="font-mono text-[11px] text-yolk">{b.n}</span><h3 className="font-display font-black uppercase text-3xl sm:text-4xl">{b.title}</h3></div>
              <p className="mt-2.5 text-[14px] leading-relaxed text-paper/70">{b.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- categories: horizontal rail (desktop) + swipe carousel (mobile) ---------------- */
function Range({ onOpenCategory }: { onOpenCategory: (index: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const mobTrack = useRef<HTMLDivElement>(null);
  const [mobIdx, setMobIdx] = useState(0);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-range-head]',
        { y: 26, opacity: 0.35 },
        { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 92%', end: 'top 48%', scrub: 0.8 } },
      );
    }, ref);
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const t = track.current!;
      const imgs = t.querySelectorAll<HTMLImageElement>('[data-range-img]');
      gsap.to(t, {
        x: () => -Math.max(0, t.scrollWidth - window.innerWidth), ease: 'none',
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: 0.75, invalidateOnRefresh: true,
          onUpdate: (st) => {
            const r = rail.current;
            if (r) r.style.transform = 'scaleX(' + (0.125 + st.progress * 0.875).toFixed(4) + ')';
            const shift = (-5 + st.progress * 10).toFixed(3);
            for (let i = 0; i < imgs.length; i++) {
              imgs[i].style.transform = `translate3d(${shift}%,0,0) scale(1.12)`;
            }
          },
        },
      });
    }, ref);
    return () => mm.revert();
  }, []);

  const scrollMobTo = (idx: number) => {
    const el = mobTrack.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(CATS.length - 1, idx));
    const card = el.children[clamped] as HTMLElement | undefined;
    if (card) {
      el.scrollTo({ left: card.offsetLeft - 20, behavior: 'smooth' });
      setMobIdx(clamped);
    }
  };

  const onMobScroll = () => {
    const el = mobTrack.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    if (!first) return;
    const stride = first.offsetWidth + 14;
    const idx = Math.max(0, Math.min(CATS.length - 1, Math.round(el.scrollLeft / stride)));
    if (idx !== mobIdx) setMobIdx(idx);
  };

  return (
    <section id="range" ref={ref} className="relative md:h-[380vh]">
      <div className="md:sticky md:top-0 md:h-[100dvh] flex flex-col justify-center overflow-hidden py-16 sm:py-20 md:pt-20 md:pb-8">
        <div data-range-head className="px-5 sm:px-8 md:px-10 lg:px-16 flex flex-wrap items-end justify-between gap-4 mb-7 md:mb-8 will-change-transform">
          <div>
            <p className="font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] text-steel mb-2.5 sm:mb-3">(The range) — 08 categories</p>
            <h2 className="font-display font-black uppercase text-[14vw] sm:text-[10vw] md:text-[6.2vw] leading-[0.86] md:leading-[0.84]">One-stop<br />shop</h2>
          </div>
          <p className="max-w-sm text-[13.5px] sm:text-[14px] leading-relaxed text-ink/70">From general packing materials such as cardboard boxes, plastic bags, bubble wrap and foam right through to bottle sleeves, perforated shrink bands and tamper evident seals for food.</p>
        </div>

        {/* Mobile intuitive swipe carousel with compact, crisp cards */}
        <div className="md:hidden">
          <div
            ref={mobTrack}
            onScroll={onMobScroll}
            className="flex gap-3.5 px-5 sm:px-8 overflow-x-auto snap-x snap-mandatory scroll-pl-5 sm:scroll-pl-8 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATS.map((c, i) => (
              <article
                key={c.name}
                onClick={() => onOpenCategory(i)}
                className="snap-start shrink-0 w-[76vw] max-w-[292px] rounded-[22px] bg-white/90 border border-ink/12 p-3.5 shadow-[0_14px_34px_-22px_hsl(var(--ink)/0.28)] flex flex-col cursor-pointer active:scale-[0.985] transition-transform"
                data-testid={`card-category-mobile-${i}`}
              >
                {c.img ? (
                  <div className="duo h-[168px] w-full rounded-[15px] relative">
                    <img src={D + c.img} alt={c.name} loading="lazy" />
                    <span className="absolute top-2.5 left-2.5 z-10 font-mono text-[10px] bg-paper/95 text-ink rounded-full px-2.5 py-0.5 border border-ink/10">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                ) : (
                  <div className="h-[168px] w-full rounded-[15px] bg-ink text-yolk flex flex-col justify-between p-4 relative overflow-hidden">
                    <span className="font-mono text-[10px] bg-paper text-ink rounded-full px-2.5 py-0.5 w-max">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-display font-black uppercase text-6xl leading-[0.85]">Sale</span>
                    <CubeMark className="absolute -right-6 -top-4 w-28 h-28 text-paper/10 [&>polygon]:fill-yolk/20" />
                  </div>
                )}
                <div className="mt-3.5 flex items-start justify-between gap-3 flex-1">
                  <div className="min-w-0">
                    <h3 className="font-display font-extrabold uppercase text-[26px] leading-none text-ink">{c.name}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-snug text-ink/65">{c.sub}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onOpenCategory(i); }}
                    aria-label={`View ${c.name} range`}
                    className="h-9 w-9 shrink-0 rounded-full bg-yolk text-ink grid place-items-center cursor-pointer"
                    data-testid={`link-category-mobile-${i}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Mobile carousel controls: centered prev / dots / next + counter */}
          <div className="mt-5 px-5 sm:px-8 flex flex-col items-center gap-2.5">
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollMobTo(mobIdx - 1)}
                disabled={mobIdx === 0}
                aria-label="Previous category"
                className="h-9 w-9 rounded-full border border-ink/20 grid place-items-center text-ink disabled:opacity-30 transition-opacity"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Category slides">
                {CATS.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    role="tab"
                    aria-selected={i === mobIdx}
                    aria-label={`Go to ${c.name}`}
                    onClick={() => scrollMobTo(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === mobIdx ? 'w-5 bg-ink' : 'w-1.5 bg-ink/25'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => scrollMobTo(mobIdx + 1)}
                disabled={mobIdx === CATS.length - 1}
                aria-label="Next category"
                className="h-9 w-9 rounded-full bg-ink text-paper grid place-items-center disabled:opacity-30 transition-opacity"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink/70 tabular-nums">
              {String(mobIdx + 1).padStart(2, '0')} / {String(CATS.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Desktop horizontal scroll rail */}
        <div ref={track} className="hidden md:flex gap-6 px-10 lg:px-16 overflow-visible w-max [will-change:transform]">
          {CATS.map((c, i) => (
            <article
              key={c.name}
              onClick={() => onOpenCategory(i)}
              className="group shrink-0 w-[30vw] lg:w-[23vw] cursor-pointer"
              data-testid={`card-category-${i}`}
            >
              {c.img ? (
                <div className="duo photo-soft-desk aspect-[4/5] rounded-[22px]">
                  <img data-range-img src={D + c.img} alt={c.name} loading="lazy" className="will-change-transform" style={{ transform: 'translate3d(-5%,0,0) scale(1.12)' }} />
                  <span className="absolute top-4 left-4 z-10 font-mono text-[11px] bg-paper text-ink rounded-full px-3 py-1">{String(i + 1).padStart(2, '0')}</span>
                  <span className="absolute bottom-4 left-4 z-10 font-mono text-[9.5px] uppercase tracking-[0.18em] bg-ink/85 text-paper rounded-full px-3 py-1 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    Quick view
                  </span>
                </div>
              ) : (
                <div className="aspect-[4/5] rounded-[22px] bg-ink text-yolk flex flex-col justify-between p-6 relative overflow-hidden">
                  <span className="font-mono text-[11px] bg-paper text-ink rounded-full px-3 py-1 w-max">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-display font-black uppercase text-[8vw] leading-[0.8]">Sale</span>
                  <CubeMark className="absolute -right-8 -top-6 w-40 h-40 text-paper/10 [&>polygon]:fill-yolk/20" />
                </div>
              )}
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-extrabold uppercase text-3xl leading-none">{c.name}</h3>
                  <p className="mt-2 text-[13px] text-ink/60">{c.sub}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenCategory(i); }}
                  aria-label={`View ${c.name} range`}
                  className="h-10 w-10 shrink-0 rounded-full border border-ink/20 grid place-items-center group-hover:bg-yolk group-hover:border-yolk transition-colors cursor-pointer"
                  data-testid={`link-category-${i}`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 px-10 lg:px-16 hidden md:block">
          <div className="relative h-px w-full bg-ink/15">
            <div ref={rail} className="absolute left-0 top-[-1px] h-[3px] w-full origin-left bg-yolk" style={{ transform: 'scaleX(0.125)' }} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Machines() { return <MachineLine machines={MACHINES} tel={TEL} />; }
function Cartons() { return <FluteLab flutes={FLUTES} cartons={CARTONS} />; }

/* ---------------- process ---------------- */
function Steps() { return <ProcessStage footer={<Brands />} />; }

/* ---------------- brands marquee ---------------- */
function Brands() {
  const ref = useRef<HTMLDivElement>(null);
  const items = [...LOGOS.map((l) => ({ l })), ...TEXT_BRANDS.map((t) => ({ t }))];
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        '[data-brands-shift]',
        { xPercent: 0 },
        { xPercent: -5, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 0.9 } },
      );
    }, ref);
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} className="py-7 md:py-8 border-b border-ink/10 overflow-hidden bg-paper text-ink" aria-label="Brands we carry">
      <p className="px-5 md:px-10 lg:px-16 font-mono text-[10.5px] uppercase tracking-[0.22em] text-steel mb-4">(Brands we carry)</p>
      <div data-brands-shift className="will-change-transform">
        <div className="marquee-track slow flex w-max items-center">
          {[0, 1].map((k) => (
            <div key={k} className="flex items-center shrink-0">
              {items.map((b, i) => (
                <div key={i} className="mx-8 md:mx-12 h-11 flex items-center">
                  {'l' in b ? (
                    <img src={B + b.l} alt={b.l.replace(/brand-|\.\w+$/g, '')} className="max-h-10 max-w-[130px] w-auto grayscale contrast-125 opacity-60 hover:opacity-100 hover:grayscale-0 transition-opacity duration-300" loading="lazy" />
                  ) : (
                    <span className="font-display font-extrabold uppercase text-2xl text-ink/40 whitespace-nowrap">{b.t}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- CTA + contact ---------------- */
function Contact({
  topic,
  setTopic,
  msg,
  setMsg,
  nameInputRef,
}: {
  topic: EnquiryTopic;
  setTopic: (t: EnquiryTopic) => void;
  msg: string;
  setMsg: (m: string) => void;
  nameInputRef: RefObject<HTMLInputElement | null>;
}) {
  const ref = useRef<HTMLElement>(null);
  const [name, setName] = useState('');
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('[data-panel]', { y: 64, scale: 0.965 }, { y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'top 28%', scrub: 0.8 } });
      gsap.fromTo('[data-contact-beams]', { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      gsap.fromTo('[data-contact-form]', { y: 34, opacity: 0.55 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 86%', end: 'top 38%', scrub: 0.8 } });
      gsap.fromTo('[data-contact-item]', { y: 22, opacity: 0.35 }, { y: 0, opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '[data-contact-grid]', start: 'top 92%', end: 'top 52%', scrub: 0.75 } });
      gsap.from('[data-cta-line] > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.11, scrollTrigger: { trigger: ref.current, start: 'top 60%' } });
    }, ref);
    return () => mm.revert();
  }, []);
  const activeTopic = TOPICS.find((t) => t.label === topic) ?? TOPICS[0];
  const mailto = `mailto:sales@mormac.com.au?subject=${encodeURIComponent(`${topic} enquiry${name ? ' — ' + name : ''}`)}&body=${encodeURIComponent(`Topic: ${topic}\n${name ? `From: ${name}\n` : ''}\n${msg}`)}`;
  return (
    <section id="contact" ref={ref} className="relative px-2 sm:px-3 md:px-4 pt-8 md:pt-10">
      <div data-panel className="relative rounded-[24px] sm:rounded-[32px] md:rounded-[44px] bg-[#14161b] text-paper overflow-hidden px-5 sm:px-8 md:px-14 lg:px-20 py-14 sm:py-20 md:py-28 will-change-transform border border-paper/[0.06]">
        {/* Oreko-style sweeping volumetric light shafts + right-side ambient halo */}
        <div data-contact-beams className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {/* Primary warm golden-amber volumetric shaft */}
          <div
            className="contact-beam-a absolute -inset-y-[35%] left-[-15%] w-[46%]"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, hsl(42 94% 52% / 0.06) 24%, hsl(45 98% 58% / 0.22) 50%, hsl(40 90% 48% / 0.07) 76%, transparent 100%)',
            }}
          />
          {/* Secondary counter-drifting deep bronze-gold shaft */}
          <div
            className="contact-beam-b absolute -inset-y-[35%] left-[18%] w-[38%]"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, hsl(36 86% 48% / 0.05) 28%, hsl(44 96% 56% / 0.17) 52%, hsl(34 80% 44% / 0.05) 78%, transparent 100%)',
            }}
          />
          {/* Crisp silver-white specular highlight ray gliding across */}
          <div
            className="contact-beam-spec absolute -inset-y-[35%] left-[5%] w-[16%]"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 38%, rgba(255,249,230,0.14) 50%, rgba(255,255,255,0.03) 64%, transparent 100%)',
            }}
          />
          {/* Warm breathing radial halo anchored behind the enquiry card */}
          <div
            className="contact-halo absolute right-[-8%] top-[8%] w-[64vw] h-[64vw] max-w-[820px] max-h-[820px] rounded-full"
            style={{
              background: 'radial-gradient(circle, hsl(44 96% 54% / 0.24) 0%, hsl(36 82% 44% / 0.11) 38%, transparent 68%)',
            }}
          />
          {/* Subtle top/bottom vignette to frame the shafts cleanly */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(120% 90% at 50% 50%, transparent 45%, rgba(12,13,17,0.68) 100%)',
            }}
          />
        </div>
        <div className="relative grid lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h2 className="font-display font-black uppercase text-[14vw] sm:text-[10vw] md:text-[7.4vw] leading-[0.88] md:leading-[0.84]">
                <span data-cta-line className="mask-line"><span>Come see</span></span>
                <span data-cta-line className="mask-line"><span>it run in</span></span>
                <span data-cta-line className="mask-line"><span className="text-yolk">Balcatta.</span></span>
              </h2>
              <p className="mt-6 sm:mt-8 max-w-md text-[14.5px] sm:text-[15px] leading-relaxed text-paper/70">Expert advice and local support across WA. Call or visit our warehouse for a demonstration.</p>
            </div>
            <div data-contact-grid className="mt-8 sm:mt-10 grid sm:grid-cols-2 gap-6 sm:gap-7 text-[14px]">
              <a data-contact-item href={TEL} className="group flex gap-3 items-start will-change-transform" data-testid="link-contact-phone"><Phone className="h-4 w-4 mt-1 shrink-0 text-yolk" /><span><span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mist">Phone</span><span className="font-display font-black text-2xl sm:text-3xl group-hover:text-yolk transition-colors">{PHONE}</span></span></a>
              <a data-contact-item href="mailto:sales@mormac.com.au" className="group flex gap-3 items-start will-change-transform" data-testid="link-contact-email"><Mail className="h-4 w-4 mt-1 shrink-0 text-yolk" /><span className="min-w-0"><span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mist">Email</span><span className="text-base sm:text-lg break-all sm:break-normal group-hover:text-yolk transition-colors">sales@mormac.com.au</span></span></a>
              <a data-contact-item href="https://maps.google.com/?q=U8/89+Erindale+Road+Balcatta+WA+6021" target="_blank" rel="noreferrer" className="group flex gap-3 items-start will-change-transform" data-testid="link-contact-map"><MapPin className="h-4 w-4 mt-1 shrink-0 text-yolk" /><span><span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mist">Warehouse</span><span className="text-base sm:text-[15.5px] leading-snug block group-hover:text-yolk transition-colors">U8/89 Erindale Road, Balcatta WA 6021</span></span></a>
              <div data-contact-item className="flex gap-3 items-start will-change-transform" data-testid="text-contact-dispatch"><Clock className="h-4 w-4 mt-1 shrink-0 text-yolk" /><span><span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mist">Dispatch &amp; demos</span><span className="text-[14px] sm:text-[15px] leading-snug block text-paper/85">Same-day &amp; next-day Perth metro. Call to book a warehouse demo or pickup.</span></span></div>
            </div>
          </div>
          <form data-contact-form className="lg:col-span-5 rounded-[22px] sm:rounded-[28px] bg-paper/[0.045] backdrop-blur-md border border-paper/12 p-5 sm:p-6 md:p-8 self-end shadow-[0_30px_70px_-30px_rgba(0,0,0,0.7)] will-change-transform" onSubmit={(e) => { e.preventDefault(); window.location.href = mailto; }} data-testid="form-enquiry">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-mist mb-4">Quick enquiry — opens your email</p>

            {/* Topic quick-select chips */}
            <div className="mb-5">
              <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-paper/50 mb-2.5">What can we help with?</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Enquiry topic">
                {TOPICS.map((t) => {
                  const on = t.label === topic;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTopic(t.label)}
                      data-testid={`chip-topic-${t.label.toLowerCase().replace(/\s+/g, '-')}`}
                      className={`h-8 sm:h-9 px-3.5 rounded-full text-[12px] sm:text-[12.5px] border transition-all duration-300 cursor-pointer ${
                        on
                          ? 'bg-yolk text-ink border-yolk font-medium shadow-[0_8px_22px_-6px_hsl(var(--yolk)/0.55)]'
                          : 'bg-paper/[0.04] text-paper/75 border-paper/15 hover:border-paper/35 hover:text-paper'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block mb-5">
              <span className="text-[12px] text-paper/60">Your name or business</span>
              <input ref={nameInputRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Balcatta Foods" className="mt-1 w-full bg-transparent border-b border-paper/25 focus:border-yolk outline-none py-2 text-base sm:text-lg placeholder:text-paper/25" data-testid="input-name" />
            </label>
            <label className="block mb-7 sm:mb-8">
              <span className="text-[12px] text-paper/60">What are you packing?</span>
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} placeholder={activeTopic.placeholder} className="mt-1 w-full bg-transparent border-b border-paper/25 focus:border-yolk outline-none py-2 text-[15px] sm:text-base resize-none placeholder:text-paper/28" data-testid="input-message" />
            </label>
            <button type="submit" className="group w-full h-12 sm:h-14 rounded-full bg-yolk text-ink text-[14px] sm:text-[15px] font-medium flex items-center justify-between pl-5 sm:pl-6 pr-1.5 sm:pr-2 cursor-pointer" data-testid="button-submit-enquiry">
              Send {topic.toLowerCase()} enquiry
              <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-ink text-yolk grid place-items-center transition-transform group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ---------------- footer ---------------- */
function Footer({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-ft-cols]', { y: 26, opacity: 0.4 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 95%', end: 'top 62%', scrub: 0.85 } });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);
  return (
    <footer ref={ref} className="relative px-5 sm:px-8 md:px-10 lg:px-16 pt-16 sm:pt-20 pb-8 overflow-hidden">
      <div data-ft-cols className="max-w-[1500px] grid grid-cols-2 md:grid-cols-12 gap-8 md:gap-10 text-[13px] will-change-transform">
        <div className="col-span-2 md:col-span-4"><Wordmark className="h-12 sm:h-14 w-auto text-ink" /></div>
        <div className="col-span-1 md:col-span-3 space-y-1 text-ink/70">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel mb-2.5 sm:mb-3">Visit</p>
          <p>U8/89 Erindale Road</p>
          <p>Balcatta, WA 6021, Australia</p>
          <p className="pt-1.5 text-[12px] text-steel">Same-day &amp; next-day Perth metro · Warehouse demos by call</p>
        </div>
        <div className="col-span-1 md:col-span-3 space-y-1 text-ink/70">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel mb-2.5 sm:mb-3">Talk</p>
          <a href={TEL} className="block hover:text-ink" data-testid="link-footer-phone">{PHONE}</a>
          <a href="mailto:sales@mormac.com.au" className="block hover:text-ink break-all sm:break-normal" data-testid="link-footer-email">sales@mormac.com.au</a>
          <a href="https://www.facebook.com/Mormac-Packaging-109874219704059/" target="_blank" rel="noreferrer" className="block hover:text-ink" data-testid="link-footer-facebook">Facebook</a>
        </div>
        <div className="col-span-2 md:col-span-2 text-ink/70">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel mb-2.5 sm:mb-3">Certified</p>
          <p>ISO 9001 suppliers</p>
          <p>Sold Australia wide</p>
        </div>
      </div>
      <div className="mt-12 sm:mt-16 md:mt-24 -mx-5 sm:-mx-8 md:-mx-10 lg:-mx-16"><DustWordmark text="Mormac" reduced={reduced} /></div>
      <div className="mt-6 flex flex-wrap justify-between gap-3 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-steel">
        <span>Trusted by Perth businesses for 30 years</span>
        <span className="flex items-center gap-2" data-testid="text-concept-note"><span className="h-1.5 w-1.5 bg-yolk blink shrink-0" />Design concept prepared for Tracy — not the live Mormac website</span>
      </div>
    </footer>
  );
}

/* ---------------- page ---------------- */
export default function Home() {
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [drawerIdx, setDrawerIdx] = useState<number | null>(null);
  const [enquiryTopic, setEnquiryTopic] = useState<EnquiryTopic>('Shrink film');
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const contactNameRef = useRef<HTMLInputElement>(null);

  const handleCategoryEnquire = (cat: CategoryItem) => {
    setDrawerIdx(null);
    setEnquiryTopic(cat.topic);
    setEnquiryMsg(`Hi Mormac team, I'd like to enquire about ${cat.name} (${cat.sub}).`);
    setTimeout(() => {
      go('contact');
      setTimeout(() => contactNameRef.current?.focus({ preventScroll: true }), 900);
    }, 180);
  };

  useEffect(() => {
    if (reduced || window.matchMedia('(pointer: coarse)').matches) return;
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.92, smoothWheel: true });
    lenisRef = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenisRef = null; };
  }, [reduced]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => clearTimeout(t);
  }, [ready]);

  return (
    <div className="grain relative bg-paper text-ink">
      <Preloader reduced={reduced} onDone={() => setReady(true)} />
      <Header ready={ready || reduced} />
      <main>
        <Hero ready={ready || reduced} reduced={reduced} />
        <Intro />
        <Band />
        <Best />
        <Range onOpenCategory={setDrawerIdx} />
        <Machines />
        <Cartons />
        <ServiceRecord />
        <Steps />
        <Contact
          topic={enquiryTopic}
          setTopic={setEnquiryTopic}
          msg={enquiryMsg}
          setMsg={setEnquiryMsg}
          nameInputRef={contactNameRef}
        />
      </main>
      <Footer reduced={reduced} />
      <CategoryDrawer
        categories={CATS}
        index={drawerIdx}
        tel={TEL}
        phone={PHONE}
        onClose={() => setDrawerIdx(null)}
        onSelect={setDrawerIdx}
        onEnquire={handleCategoryEnquire}
        onJump={go}
      />
    </div>
  );
}
