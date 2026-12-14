import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { HeroGalleryItem } from '@/data/heroGalleryConfig';

interface HeroGalleryCarouselProps {
  items: HeroGalleryItem[];
}

export const HeroGalleryCarousel: React.FC<HeroGalleryCarouselProps> = ({ items }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const startXRef = useRef(0);
  const scrollStartRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(items.length > 1);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 12);
    setCanScrollRight(el.scrollLeft < maxScroll - 12);

    const children = Array.from(el.children) as HTMLElement[];
    if (children.length === 0) return;

    const trackLeft = el.getBoundingClientRect().left;
    let closestIdx = 0;
    let minDistance = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.getBoundingClientRect().left - trackLeft);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('resize', updateScrollState);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [updateScrollState, items.length]);

  const handleScroll = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(updateScrollState);
  };

  const scrollByStep = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const firstSlide = el.firstElementChild as HTMLElement | null;
    const step = firstSlide ? firstSlide.offsetWidth : el.clientWidth * 0.5;
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = el.children[index] as HTMLElement | undefined;
    if (!target) return;
    el.scrollTo({
      left: target.offsetLeft,
      behavior: 'smooth',
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    startXRef.current = e.pageX;
    scrollStartRef.current = el.scrollLeft;
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    const deltaX = e.pageX - startXRef.current;
    if (Math.abs(deltaX) > 6) {
      hasDraggedRef.current = true;
    }
    trackRef.current.scrollLeft = scrollStartRef.current - deltaX;
  };

  const stopDragging = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handleSlideClick = (e: React.MouseEvent) => {
    if (hasDraggedRef.current) {
      e.preventDefault();
      hasDraggedRef.current = false;
    }
  };

  return (
    <div
      className="relative w-full h-full bg-transparent group/gallery"
      role="region"
      aria-label="Galerie de mode SAPÉA"
    >
      {/* Desktop Navigation Arrows */}
      <button
        type="button"
        onClick={() => scrollByStep('prev')}
        disabled={!canScrollLeft}
        aria-label="Tenues précédentes"
        className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-surface/80 backdrop-blur-md text-primary shadow-md absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 transition-all duration-200 hover:bg-primary hover:text-on-primary active:scale-95 disabled:opacity-0 disabled:pointer-events-none"
      >
        <span className="material-symbols-outlined text-[22px]">chevron_left</span>
      </button>

      <button
        type="button"
        onClick={() => scrollByStep('next')}
        disabled={!canScrollRight}
        aria-label="Tenues suivantes"
        className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-surface/80 backdrop-blur-md text-primary shadow-md absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 transition-all duration-200 hover:bg-primary hover:text-on-primary active:scale-95 disabled:opacity-0 disabled:pointer-events-none"
      >
        <span className="material-symbols-outlined text-[22px]">chevron_right</span>
      </button>

      {/* Full-Bleed Edge-to-Edge Scrollable Track (No Cards, Transparent Background) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className={`flex gap-0 w-full h-full overflow-x-auto no-scrollbar bg-transparent select-none touch-pan-x ${
          isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory scroll-smooth'
        }`}
      >
        {items.map((item, idx) => {
          const slideInner = (
            <div className="relative w-full h-full overflow-hidden bg-transparent">
              <img
                src={item.image}
                alt={item.alt}
                loading={idx < 4 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                draggable={false}
                style={{ objectPosition: item.objectPosition || 'center top' }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/slide:scale-[1.03]"
              />

              {/* Transparent-to-dark subtle bottom scrim only for label legibility */}
              <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-sapea-charcoal/70 via-sapea-charcoal/25 to-transparent pointer-events-none" />

              {/* Discrete floating category & title (no card box) */}
              <div className="absolute bottom-5 left-4 right-4 sm:bottom-6 sm:left-5 sm:right-5 flex items-end justify-between gap-2 text-white">
                <div className="flex flex-col gap-1">
                  <span className="w-fit text-[11px] font-label-sm font-bold tracking-widest uppercase text-secondary-container drop-shadow-sm">
                    {item.category}
                  </span>
                  <span className="font-headline-sm sm:font-headline-md text-headline-sm sm:text-headline-md text-white font-bold leading-tight drop-shadow-sm">
                    {item.title}
                  </span>
                </div>
              </div>
            </div>
          );

          const slideClasses =
            'group/slide shrink-0 snap-center w-full min-w-full h-full bg-transparent animate-sapea-fade-up block';

          if (item.href) {
            return (
              <Link
                key={item.id}
                to={item.href}
                onClick={handleSlideClick}
                draggable={false}
                className={slideClasses}
                style={{ animationDelay: `${Math.min(idx, 4) * 70}ms` }}
              >
                {slideInner}
              </Link>
            );
          }

          return (
            <div
              key={item.id}
              className={slideClasses}
              style={{ animationDelay: `${Math.min(idx, 4) * 70}ms` }}
            >
              {slideInner}
            </div>
          );
        })}
      </div>

      {/* Discrete Progress Indicators overlaid cleanly at bottom center */}
      {items.length > 1 && (
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-sapea-charcoal/35 backdrop-blur-sm"
          aria-label="Progression de la galerie"
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Afficher ${item.title}`}
                aria-current={isActive ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-6 bg-secondary-container'
                    : 'w-1.5 bg-white/60 hover:bg-white'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
