import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Maximize2, X } from 'lucide-react';

const PORTFOLIO_SLIDES = [
  {
    src: '/portfolio/work-01.jpg',
    title: 'RV University — Navodaya 2025 Inaugural Stage',
    category: 'University & Convocation',
    detail: 'Panoramic multi-panel LED backdrop, floral dais architecture & ceremonial seating'
  },
  {
    src: '/portfolio/work-03.jpg',
    title: 'Future Business Builders — Mega Arena Production',
    category: 'Corporate Arena Summit',
    detail: 'Widescreen LED walls, overhead concert truss rigging & synchronized emerald stage lighting'
  },
  {
    src: '/portfolio/work-15.jpg',
    title: 'Traditional Heritage Courtyard Stage Craft',
    category: 'Cultural & Heritage Set',
    detail: 'Custom-built carved wooden facade, terracotta shutters, brass columns & mango-leaf torana'
  },
  {
    src: '/portfolio/work-13.jpg',
    title: 'NITTE Graduation Ceremony — Grand Pavilion Tent',
    category: 'Pavilion & Marquee Production',
    detail: 'Full-span white German-hanger pavilion interior with stage, projection & live ceremony'
  },
  {
    src: '/portfolio/work-14.jpg',
    title: 'NMKRV 17th Graduation Day — Auditorium Direction',
    category: 'Academic Auditorium',
    detail: 'Complete theater staging, twin vertical LED totems & fresh floral stage apron'
  },
  {
    src: '/portfolio/work-05.jpg',
    title: 'Enterprise Keynote — Broadcast Arena Stage',
    category: 'Large-Scale Corporate',
    detail: 'Monumental arena stage structure with multi-screen live feed & truss array'
  },
  {
    src: '/portfolio/work-02.jpg',
    title: 'Custom Outdoor Exhibition Pavilion & Entry',
    category: 'Expo & Brand Showcase',
    detail: 'Red-carpeted marquee entrance with illuminated showcase galleries'
  },
  {
    src: '/portfolio/work-06.jpg',
    title: 'Bengaluru Cultural Heritage Stage Set',
    category: 'Cultural Production',
    detail: 'Themed architectural backdrop, brass ceremonial lamp & draped dignitary dais'
  },
  {
    src: '/portfolio/work-16.jpg',
    title: 'Convocation Dais & Floral Stage Styling',
    category: 'Ceremonial Decor',
    detail: 'Fresh rose and carnation stage border paired with royal wooden seating'
  },
  {
    src: '/portfolio/work-12.jpg',
    title: 'Navodaya 2025 — Wide Plenary Stage Build',
    category: 'Institutional Gala',
    detail: 'End-to-end wide-format branding, floral fascia & live stage management'
  },
  {
    src: '/portfolio/work-10.jpg',
    title: 'Concert Truss, Lighting & Stage Engineering',
    category: 'Technical Production',
    detail: 'Heavy-duty aluminium truss spans, moving-head lighting & modular stage decking'
  },
  {
    src: '/portfolio/work-11.jpg',
    title: 'Executive Fireside & Leadership Panel Stage',
    category: 'Executive Forum',
    detail: 'Elevated crimson-carpeted lounge dais with seamless black LED display wall'
  },
  {
    src: '/portfolio/work-17.jpg',
    title: 'Custom Structural Truss & Draped Stage Build',
    category: 'Stage Architecture',
    detail: 'Precision structural framing, red-carpeted steps & full perimeter draping'
  },
  {
    src: '/portfolio/work-08.jpg',
    title: 'Covered Banquet & Delegate Dining Pavilion',
    category: 'Hospitality & Dining',
    detail: 'Crisp black-and-white draped banquet seating arranged under an open-air pavilion'
  },
  {
    src: '/portfolio/work-09.jpg',
    title: 'VIP & Delegate Arena Seating Architecture',
    category: 'Crowd & Venue Ops',
    detail: 'Zoned seating sections, perimeter barricading & clear stage sightlines'
  },
  {
    src: '/portfolio/work-04.jpg',
    title: 'High-Capacity Plenary Seating Assembly',
    category: 'Convention Setup',
    detail: 'Precision-aligned audience seating for large-format summits and town halls'
  },
  {
    src: '/portfolio/work-07.jpg',
    title: 'Mega Exhibition Hall & Arena Transformation',
    category: 'Turnkey Venue Build',
    detail: 'Full indoor convention hall layout, acoustic line-arrays & seating grid'
  }
];

export default function WorkShowcaseSlider() {
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartX = useRef(null);
  const touchEndX = useRef(null);
  const thumbRailRef = useRef(null);
  const total = PORTFOLIO_SLIDES.length;

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Smooth auto-slide (pauses on hover or when lightbox is open)
  useEffect(() => {
    if (!isPlaying || isHovered || lightboxOpen) return;
    const timer = setInterval(goNext, 4200);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered, lightboxOpen, goNext]);

  // Keyboard navigation when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, goNext, goPrev]);

  // Keep active thumbnail smoothly centered inside the horizontal thumb rail (without scrolling page)
  useEffect(() => {
    const rail = thumbRailRef.current;
    if (!rail) return;
    const activeBtn = rail.children[current];
    if (!activeBtn) return;
    const targetLeft = activeBtn.offsetLeft - rail.clientWidth / 2 + activeBtn.clientWidth / 2;
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [current]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = null;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const delta = touchStartX.current - touchEndX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const prevIndex = (current - 1 + total) % total;
  const nextIndex = (current + 1) % total;
  const activeSlide = PORTFOLIO_SLIDES[current];

  return (
    <div
      className="w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Label Bar — Subtle & Refined */}
      <div className="flex items-center justify-between gap-3 mb-2.5 px-0.5">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-[1.5px] bg-[#D94204] dark:bg-[#FA5A0F]" />
          <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#D94204] dark:text-[#FA5A0F]">
            Our Live Event Productions
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono font-semibold text-[#57483E] dark:text-[#D4C4B4] whitespace-nowrap">
            {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            title={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="w-7 h-7 rounded-[6px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-center text-[#57483E] dark:text-[#D4C4B4] hover:text-[#D94204] dark:hover:text-[#FA5A0F] transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="View full-screen photo"
            title="View full-screen photo"
            className="w-7 h-7 rounded-[6px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-center text-[#57483E] dark:text-[#D4C4B4] hover:text-[#D94204] dark:hover:text-[#FA5A0F] transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Centerpiece Showcase Stage — Peeking Side Previews on Desktop, Full-Focus Touch Slider on Phone & Tablet */}
      <div className="relative flex items-center justify-center gap-3 md:gap-4">

        {/* Left Peeking Slide (Desktop lg+) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous production photo"
          className="hidden xl:block relative w-[13%] shrink-0 aspect-[4/5] max-h-[380px] rounded-[12px] overflow-hidden border border-[#DFCEB9] dark:border-[#3A2C23] opacity-55 hover:opacity-85 transition-all duration-300 group cursor-pointer focus:outline-none"
        >
          <img
            src={PORTFOLIO_SLIDES[prevIndex].src}
            alt={PORTFOLIO_SLIDES[prevIndex].title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-[#110C09]/35 group-hover:bg-[#110C09]/15 transition-colors" />
        </button>

        {/* Main Active Center Frame */}
        <div
          className="relative flex-1 max-w-4xl mx-auto p-2 sm:p-2.5 rounded-[16px] bg-[#FFFDF9] dark:bg-[#18110D] border border-[#DFCEB9] dark:border-[#3A2C23] shadow-[0_20px_55px_-22px_rgba(28,20,16,0.22)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative overflow-hidden rounded-[11px] aspect-[16/10] sm:aspect-[16/9] md:aspect-[19/9] bg-[#18110D]">
            {/* Horizontal Sliding Track */}
            <div
              className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {PORTFOLIO_SLIDES.map((slide, idx) => (
                <div
                  key={slide.src}
                  onClick={() => setLightboxOpen(true)}
                  className="w-full h-full shrink-0 relative cursor-zoom-in select-none"
                >
                  <img
                    src={slide.src}
                    alt={slide.title}
                    loading={idx <= 2 ? 'eager' : 'lazy'}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle editorial gradient at bottom for clean caption legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#110C09]/88 via-[#110C09]/15 to-transparent pointer-events-none" />
                </div>
              ))}
            </div>

            {/* Category Tag — Top Left */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#110C09]/75 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E4B35A]">
                {activeSlide.category}
              </span>
            </div>

            {/* Stamped Brand Crest — Top Right */}
            <div className="hidden sm:flex absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-10 h-10 rounded-full bg-[#FAF5EE]/92 dark:bg-[#110C09]/88 backdrop-blur-md border border-[#DFCEB9]/80 dark:border-[#3A2C23] items-center justify-center p-1.5 shadow-md pointer-events-none">
              <img
                src="/brand/udhbhava-mark.png"
                alt="Udhbhava"
                className="w-full h-auto object-contain"
              />
            </div>

            {/* Left / Right Navigation Arrows */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous work photo"
              className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#110C09]/65 hover:bg-[#D94204] text-[#FBF5EC] backdrop-blur-md border border-white/20 flex items-center justify-center transition-all active:scale-95 shadow-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next work photo"
              className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#110C09]/65 hover:bg-[#D94204] text-[#FBF5EC] backdrop-blur-md border border-white/20 flex items-center justify-center transition-all active:scale-95 shadow-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Bottom Caption Overlay */}
            <div className="absolute bottom-0 inset-x-0 z-10 p-3.5 sm:p-5 flex items-end justify-between gap-4 pointer-events-none">
              <div className="min-w-0">
                <h3 className="font-display font-semibold text-lg sm:text-2xl md:text-[26px] text-[#FBF5EC] leading-tight truncate">
                  {activeSlide.title}
                </h3>
                <p className="text-[11.5px] sm:text-xs text-[#D4C4B4] mt-0.5 line-clamp-1">
                  {activeSlide.detail}
                </p>
              </div>
              <span className="hidden md:inline-block shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FBF5EC]/75">
                Tap photo to expand
              </span>
            </div>

            {/* Slim Vermilion Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/15 z-20">
              <div
                className="h-full bg-[#FA5A0F] transition-all duration-500 ease-out"
                style={{ width: `${((current + 1) / total) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Peeking Slide (Desktop lg+) */}
        <button
          type="button"
          onClick={goNext}
          aria-label="Next production photo"
          className="hidden xl:block relative w-[13%] shrink-0 aspect-[4/5] max-h-[380px] rounded-[12px] overflow-hidden border border-[#DFCEB9] dark:border-[#3A2C23] opacity-55 hover:opacity-85 transition-all duration-300 group cursor-pointer focus:outline-none"
        >
          <img
            src={PORTFOLIO_SLIDES[nextIndex].src}
            alt={PORTFOLIO_SLIDES[nextIndex].title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-[#110C09]/35 group-hover:bg-[#110C09]/15 transition-colors" />
        </button>

      </div>

      {/* Interactive Filmstrip Thumbnail Rail — Visible & Scrollable on Phone, Tablet & Desktop */}
      <div className="max-w-4xl mx-auto mt-3">
        <div
          ref={thumbRailRef}
          className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
        >
          {PORTFOLIO_SLIDES.map((slide, idx) => {
            const isActive = idx === current;
            return (
              <button
                key={slide.src}
                type="button"
                onClick={() => setCurrent(idx)}
                aria-label={`View production ${idx + 1}: ${slide.title}`}
                className={`relative shrink-0 w-16 sm:w-20 aspect-[16/10] rounded-[7px] overflow-hidden border-2 transition-all duration-200 ${
                  isActive
                    ? 'border-[#D94204] dark:border-[#FA5A0F] opacity-100 scale-[1.03] shadow-sm'
                    : 'border-transparent opacity-55 hover:opacity-90'
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Viewer */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#110C09]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 animate-fade-in"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen preview"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-[#D94204] text-white flex items-center justify-center transition-colors border border-white/15"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="relative max-w-6xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full flex items-center justify-center">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-2 sm:left-4 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#110C09]/75 hover:bg-[#D94204] text-white flex items-center justify-center border border-white/20 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <img
                src={activeSlide.src}
                alt={activeSlide.title}
                className="max-h-[76vh] w-auto max-w-full rounded-[12px] border border-[#3A2C23] shadow-2xl object-contain"
              />

              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-2 sm:right-4 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#110C09]/75 hover:bg-[#D94204] text-white flex items-center justify-center border border-white/20 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            <div className="mt-4 text-center max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E4B35A]">
                {activeSlide.category} · {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#FBF5EC] mt-1">
                {activeSlide.title}
              </h4>
              <p className="text-xs sm:text-sm text-[#D4C4B4] mt-1">
                {activeSlide.detail}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
