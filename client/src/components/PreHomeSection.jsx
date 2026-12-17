import React from 'react';
import {
  TopLeftCornerDrape,
  BottomRightTornCorner,
  SparkleStar,
  HeartOutline,
  NameDividerHeart
} from './Ornaments';

export default function PreHomeSection({ data, onOpenIt }) {
  const { greeting, name, paragraph1, paragraph2, paragraph3, buttonText } = data;

  return (
    <section id="pre-home" className="parchment-page pre-home" aria-label="Birthday Cover">
      {/* Decorative Corners & Florals */}
      <TopLeftCornerDrape />
      <BottomRightTornCorner />

      <img
        src="/assets/floral-corner.jpg"
        alt=""
        className="floral-cluster floral-cluster--tr"
        aria-hidden="true"
      />
      <img
        src="/assets/floral-corner.jpg"
        alt=""
        className="floral-cluster floral-cluster--bl"
        aria-hidden="true"
      />

      {/* Gold Sparkles */}
      <SparkleStar className="sparkle-pos--cover-1" size={20} />
      <SparkleStar className="sparkle-pos--cover-2" size={16} />
      <SparkleStar className="sparkle-pos--cover-3" size={22} />

      {/* Centered Tribute Content */}
      <div className="pre-home__content">
        <p className="pre-home__greeting reveal-up is-visible">{greeting}</p>

        <div className="pre-home__name-wrap reveal-up is-visible">
          <svg
            className="name-swash name-swash--left"
            viewBox="0 0 90 54"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M84 44 C54 50 18 44 10 26 C4 12 18 4 28 10 C35 14 33 25 22 26"
              stroke="#680e1a"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <h1 className="pre-home__name">{name}</h1>
          <svg
            className="name-swash name-swash--right"
            viewBox="0 0 118 58"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 40 C26 42 54 44 76 34 C86 29 88 20 80 18 C73 16 70 25 78 31 C86 37 97 34 102 27"
              stroke="#680e1a"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M101 35 C101 35 91 28.5 91 22 C91 18.6 93.8 16.2 96.8 16.2 C98.9 16.2 100.3 17.6 101 19.3 C101.7 17.6 103.1 16.2 105.2 16.2 C108.2 16.2 111 18.6 111 22 C111 28.5 101 35 101 35 Z"
              stroke="#680e1a"
              strokeWidth="1.55"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <NameDividerHeart />

        <div className="pre-home__copy">
          <p className="tribute-para whitespace-line">{paragraph1}</p>
          <p className="tribute-para whitespace-line">{paragraph2}</p>

          <div className="pre-home__mini-heart">
            <HeartOutline size={21} />
          </div>

          <p className="tribute-para pre-home__grateful">{paragraph3}</p>
        </div>

        <button
          type="button"
          className="open-it-btn"
          onClick={onOpenIt}
          aria-label="Open birthday tribute"
        >
          <span className="open-it-btn__inner">
            <span>{buttonText}</span>
            <svg
              className="open-it-btn__arrow"
              width="20"
              height="14"
              viewBox="0 0 22 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 7 H20 M14 1.5 L20 7 L14 12.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>
    </section>
  );
}
