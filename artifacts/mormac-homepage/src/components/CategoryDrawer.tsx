import { useEffect } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Phone, X } from 'lucide-react';
import { CubeMark } from './Logo';

const D = import.meta.env.BASE_URL + 'brand/';

export type EnquiryTopic = 'Shrink film' | 'Machinery demo' | 'Custom cartons' | 'General supplies';

export type CategoryItem = {
  name: string;
  img: string;
  sub: string;
  tag: string;
  blurb: string;
  items: string[];
  topic: EnquiryTopic;
  jumpTo?: string;
};

type Props = {
  categories: CategoryItem[];
  index: number | null;
  tel: string;
  phone: string;
  onClose: () => void;
  onSelect: (index: number) => void;
  onEnquire: (cat: CategoryItem) => void;
  onJump?: (sectionId: string) => void;
};

export function CategoryDrawer({
  categories,
  index,
  tel,
  phone,
  onClose,
  onSelect,
  onEnquire,
  onJump,
}: Props) {
  const open = index !== null;
  const cat = index !== null ? categories[index] : null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && index !== null) onSelect((index + 1) % categories.length);
      else if (e.key === 'ArrowLeft' && index !== null) onSelect((index + categories.length - 1) % categories.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [open, index, categories.length, onClose, onSelect]);

  return (
    <div
      data-lenis-prevent={open ? '' : undefined}
      data-lenis-prevent-wheel={open ? '' : undefined}
      data-lenis-prevent-touch={open ? '' : undefined}
      className={`fixed inset-0 z-[80] ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      {/* Backdrop: ramps dim + blur immediately on click without parent-opacity lag */}
      <div
        className={`absolute inset-0 touch-none transition-[background-color,backdrop-filter] duration-300 ease-[cubic-bezier(.22,1,.36,1)] will-change-[background-color,backdrop-filter] ${
          open ? 'bg-ink/55 backdrop-blur-[5px]' : 'bg-ink/0 backdrop-blur-0'
        }`}
        onClick={onClose}
        onWheel={(e) => e.preventDefault()}
        data-testid="backdrop-category-drawer"
      />

      {/* Drawer panel: bottom sheet on mobile, right editorial drawer on desktop */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={cat ? `${cat.name} range details` : 'Category details'}
        data-testid="drawer-category"
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className={`absolute inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 md:w-full md:max-w-[490px] max-h-[90dvh] md:max-h-none bg-paper text-ink rounded-t-[28px] md:rounded-t-none md:rounded-l-[28px] border-t md:border-t-0 md:border-l border-ink/12 flex flex-col overflow-hidden transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] will-change-transform ${
          open
            ? 'translate-y-0 md:translate-x-0 shadow-[0_-24px_70px_-20px_rgba(0,0,0,0.45)] md:shadow-[-30px_0_80px_-20px_rgba(0,0,0,0.4)]'
            : 'translate-y-full md:translate-y-0 md:translate-x-full shadow-none'
        }`}
      >
        {/* Mobile grab bar */}
        <div className="md:hidden flex justify-center pt-3 pb-1 shrink-0">
          <span className="h-1 w-10 rounded-full bg-ink/20" />
        </div>

        {cat && index !== null && (
          <>
            {/* Top header bar */}
            <div className="flex items-center justify-between gap-3 px-5 sm:px-7 pt-3 md:pt-6 pb-4 border-b border-ink/10 shrink-0">
              <div className="min-w-0 flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-steel">
                <span className="tabular-nums text-ink font-medium whitespace-nowrap shrink-0">
                  {String(index + 1).padStart(2, '0')} / {String(categories.length).padStart(2, '0')}
                </span>
                <span className="h-1 w-1 rounded-full bg-yolk ring-1 ring-ink/30 shrink-0" />
                <span className="truncate">{cat.tag}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect((index + categories.length - 1) % categories.length)}
                  aria-label="Previous category"
                  className="h-8 w-8 rounded-full border border-ink/15 grid place-items-center text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelect((index + 1) % categories.length)}
                  aria-label="Next category"
                  className="h-8 w-8 rounded-full border border-ink/15 grid place-items-center text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close range details"
                  data-testid="button-close-drawer"
                  className="ml-1 h-8 w-8 rounded-full bg-ink text-paper grid place-items-center hover:bg-yolk hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              onWheel={(e) => e.stopPropagation()}
              data-testid="drawer-scroll-body"
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-7 py-5 sm:py-6 space-y-6"
            >
              {cat.img ? (
                <div className="duo h-[176px] sm:h-[205px] w-full rounded-[20px] border border-ink/10 relative bg-white">
                  <img src={D + cat.img} alt={cat.name} />
                </div>
              ) : (
                <div className="h-[176px] sm:h-[205px] w-full rounded-[20px] bg-ink text-yolk flex flex-col justify-between p-5 relative overflow-hidden">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] bg-paper text-ink rounded-full px-3 py-1 w-max">
                    Balcatta warehouse
                  </span>
                  <span className="font-display font-black uppercase text-6xl sm:text-7xl leading-[0.82]">Sale</span>
                  <CubeMark className="absolute -right-6 -top-4 w-32 h-32 text-paper/10 [&>polygon]:fill-yolk/20" />
                </div>
              )}

              <div>
                <h3
                  className="font-display font-black uppercase text-4xl sm:text-[2.75rem] leading-[0.9] text-ink"
                  data-testid="text-drawer-title"
                >
                  {cat.name}
                </h3>
                <p className="mt-3 text-[14px] sm:text-[14.5px] leading-relaxed text-ink/75">{cat.blurb}</p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-steel pb-2.5 border-b border-ink/12">
                  Included in this range
                </p>
                <ul className="divide-y divide-ink/10">
                  {cat.items.map((item, i) => (
                    <li key={item} className="py-2.5 flex items-center gap-3 text-[13.5px] sm:text-[14px] text-ink/85">
                      <span className="font-mono text-[10px] text-steel tabular-nums w-5">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {cat.jumpTo && onJump && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJump(cat.jumpTo!);
                  }}
                  className="w-full flex items-center justify-between rounded-[16px] border border-ink/15 bg-white/75 hover:bg-white px-4 py-3 text-[13px] font-medium text-ink transition-colors cursor-pointer"
                >
                  <span>Explore the 09 Italian machines on this page</span>
                  <ArrowUpRight className="h-4 w-4 text-steel" />
                </button>
              )}

              <div className="rounded-[16px] bg-ink/[0.04] border border-ink/10 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-steel flex flex-wrap items-center justify-between gap-2">
                <span>Same-day / next-day Perth metro</span>
                <span className="text-ink">Australia-wide dispatch</span>
              </div>
            </div>

            {/* Sticky bottom action bar */}
            <div className="px-5 sm:px-7 py-4 border-t border-ink/10 bg-paper/95 backdrop-blur-sm flex flex-col sm:flex-row gap-2.5 shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => onEnquire(cat)}
                data-testid="button-drawer-enquire"
                className="group flex-1 h-12 rounded-full bg-yolk text-ink text-[13.5px] sm:text-[14px] font-medium flex items-center justify-between pl-5 pr-1.5 cursor-pointer hover:brightness-95 transition-all"
              >
                <span>Enquire about {cat.name}</span>
                <span className="h-9 w-9 rounded-full bg-ink text-yolk grid place-items-center transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
              <a
                href={tel}
                data-testid="link-drawer-call"
                className="h-12 rounded-full border border-ink/20 bg-paper text-ink px-5 text-[13.5px] font-medium flex items-center justify-center gap-2 hover:bg-ink hover:text-paper transition-colors shrink-0"
              >
                <Phone className="h-4 w-4" />
                <span>{phone}</span>
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
