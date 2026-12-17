import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SparkleStar, HeartOutline, PolaroidOrbitLoops } from './Ornaments';

export default function LandingSection({ cms, isOpened }) {
  const { photos = [], heroCarouselCaption, dreamsSection, seasonsSection, closingSection } = cms;
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const touchStartX = useRef(null);

  const total = photos.length;

  useEffect(() => {
    if (activeIndex >= total && total > 0) {
      setActiveIndex(0);
    }
  }, [total, activeIndex]);

  const handlePrev = useCallback(() => {
    if (!total) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    if (!total) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Subtle auto-gentle rotation when lightbox is closed
  useEffect(() => {
    if (total <= 1 || lightboxIndex !== null) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 6500);
    return () => clearInterval(timer);
  }, [total, lightboxIndex]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + total) % total);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % total);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, total]);

  // Determine up to 3 visible Polaroids for the tilted fan
  const getVisibleCards = () => {
    if (total === 0) return [];
    if (total === 1) {
      return [{ photo: photos[0], slot: 'center', index: 0 }];
    }
    if (total === 2) {
      return [
        { photo: photos[activeIndex % 2], slot: 'left', index: activeIndex % 2 },
        { photo: photos[(activeIndex + 1) % 2], slot: 'right', index: (activeIndex + 1) % 2 }
      ];
    }
    return [
      { photo: photos[activeIndex % total], slot: 'left', index: activeIndex % total },
      { photo: photos[(activeIndex + 1) % total], slot: 'center', index: (activeIndex + 1) % total },
      { photo: photos[(activeIndex + 2) % total], slot: 'right', index: (activeIndex + 2) % total }
    ];
  };

  const visibleCards = getVisibleCards();

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) handlePrev();
      else handleNext();
    }
    touchStartX.current = null;
  };

  return (
    <main
      id="main-landing"
      className={`parchment-page landing-page ${isOpened ? 'is-opened' : ''}`}
      aria-label="Birthday Tribute"
    >
      {/* Delicate Background Accents */}
      <SparkleStar className="sparkle-pos--landing-1" size={24} />
      <SparkleStar className="sparkle-pos--landing-2" size={14} />

      <img
        src="/assets/floral-corner.jpg"
        alt=""
        className="floral-cluster floral-cluster--mid-right"
        aria-hidden="true"
      />
      <img
        src="/assets/floral-corner.jpg"
        alt=""
        className="floral-cluster floral-cluster--landing-bl"
        aria-hidden="true"
      />
      <img
        src="/assets/floral-corner.jpg"
        alt=""
        className="floral-cluster floral-cluster--landing-br"
        aria-hidden="true"
      />

      <div className="landing-container">
        {/* SECTION 1: 3-Card Tilted Polaroid Carousel */}
        <section className="carousel-section reveal-on-scroll" aria-label="Memory Gallery">
          <div
            className="polaroid-stage"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <PolaroidOrbitLoops />

            <button
              type="button"
              className="carousel-nav carousel-nav--prev"
              onClick={handlePrev}
              aria-label="Previous photos"
              disabled={total <= 1}
            >
              <ChevronLeft size={18} strokeWidth={2} />
            </button>

            <div className="polaroid-trio">
              {visibleCards.map(({ photo, slot, index }) => (
                <button
                  key={`${photo.id}-${slot}`}
                  type="button"
                  className={`polaroid-card polaroid-card--${slot}`}
                  onClick={() => setLightboxIndex(index)}
                  title={photo.caption || 'View full resolution'}
                >
                  <div className="polaroid-card__frame">
                    <img
                      src={photo.url}
                      alt={photo.caption || 'Stuti memory'}
                      className="polaroid-card__img"
                      style={{ objectPosition: photo.focalPoint || 'center 25%' }}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="carousel-nav carousel-nav--next"
              onClick={handleNext}
              aria-label="Next photos"
              disabled={total <= 1}
            >
              <ChevronRight size={18} strokeWidth={2} />
            </button>
          </div>

          {total > 1 && (
            <div className="carousel-dots" role="tablist" aria-label="Gallery slides">
              {photos.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Slide ${idx + 1}`}
                  className={`carousel-dot ${idx === activeIndex ? 'is-active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>
          )}

          <p className="hero-caption whitespace-line">{heroCarouselCaption}</p>
        </section>

        {/* SECTION 2: The life she dreams of */}
        <section className="dreams-section reveal-on-scroll" aria-label="The life she dreams of">
          <div className="section-heading-rule">
            <span className="rule-line rule-line--left" />
            <h2 className="section-heading">{dreamsSection.heading}</h2>
            <span className="rule-line rule-line--right" />
          </div>

          <div className="dreams-skyline-wrap">
            <img
              src="/assets/dreams-skyline.jpg"
              alt="South Mumbai, Bandra Sea Link, New York City, and Las Vegas architectural watercolor"
              className="dreams-skyline-img"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="dreams-grid">
            {dreamsSection.items.map((item, idx) => (
              <div key={idx} className="dream-item">
                <h3 className="dream-item__title">{item.title}</h3>
                <p className="dream-item__desc">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: Through every season */}
        <section className="seasons-section reveal-on-scroll" aria-label="Through every season">
          <div className="section-heading-rule">
            <span className="rule-line rule-line--left" />
            <h2 className="section-heading">{seasonsSection.heading}</h2>
            <span className="rule-line rule-line--right" />
          </div>

          <div className="seasons-trio">
            <div className="seasons-quote-col">
              <blockquote className="seasons-quote whitespace-line">
                {seasonsSection.quote}
              </blockquote>
              <p className="seasons-author">{seasonsSection.author}</p>
            </div>

            <div className="seasons-art-col">
              <img
                src="/assets/seasons-trees.jpg"
                alt="Winter bare tree turning into pink blooming spring cherry blossom tree"
                className="seasons-art-img"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="seasons-reflection-col">
              <p className="seasons-reflection">{seasonsSection.reflection}</p>
            </div>
          </div>
        </section>

        {/* SECTION 4: Closing Tribute & Keepsake Pill */}
        <footer className="closing-section reveal-on-scroll" aria-label="Closing birthday wishes">
          <div className="closing-heart">
            <HeartOutline size={20} />
          </div>

          <p className="closing-tribute">{closingSection.tribute}</p>

          <div className="keepsake-pill">
            <p className="keepsake-pill__text">{closingSection.keepsakePill}</p>
          </div>

          <div className="closing-heart closing-heart--bottom">
            <HeartOutline size={20} />
          </div>
        </footer>
      </div>

      {/* High-Resolution Lightbox Modal */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="High resolution photo viewer"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo viewer"
            >
              <X size={20} />
            </button>

            {total > 1 && (
              <button
                type="button"
                className="lightbox-arrow lightbox-arrow--prev"
                onClick={() => setLightboxIndex((i) => (i - 1 + total) % total)}
                aria-label="Previous photo"
              >
                <ChevronLeft size={24} />
              </button>
            )}

            <div className="lightbox-frame">
              <img
                src={photos[lightboxIndex].url}
                alt={photos[lightboxIndex].caption || 'Stuti high-resolution photo'}
                className="lightbox-img"
              />
              {(photos[lightboxIndex].caption || total > 1) && (
                <div className="lightbox-caption-bar">
                  <span>{photos[lightboxIndex].caption || 'Memories'}</span>
                  <span className="lightbox-counter">
                    {lightboxIndex + 1} / {total}
                  </span>
                </div>
              )}
            </div>

            {total > 1 && (
              <button
                type="button"
                className="lightbox-arrow lightbox-arrow--next"
                onClick={() => setLightboxIndex((i) => (i + 1) % total)}
                aria-label="Next photo"
              >
                <ChevronRight size={24} />
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
