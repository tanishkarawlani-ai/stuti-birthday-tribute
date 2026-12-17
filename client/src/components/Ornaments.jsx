import React from 'react';

export function TopLeftCornerDrape() {
  return (
    <svg
      className="corner-drape corner-drape--tl"
      viewBox="0 0 420 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="burgundyGradTL" x1="0" y1="0" x2="360" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#49050e" />
          <stop offset="55%" stopColor="#6b0f1b" />
          <stop offset="100%" stopColor="#861d28" />
        </linearGradient>
        <linearGradient id="blushRibbonTL" x1="60" y1="0" x2="390" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e8b8ae" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f5ddd3" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="goldArcTL" x1="0" y1="360" x2="400" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c4955e" stopOpacity="0.2" />
          <stop offset="45%" stopColor="#d9b17e" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#b8844c" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {/* Soft blush watercolor fold behind burgundy */}
      <path
        d="M0 0 H390 C310 60 215 110 140 180 C82 234 45 295 0 365 Z"
        fill="url(#blushRibbonTL)"
      />

      {/* Deep burgundy silk corner */}
      <path
        d="M0 0 H315 C240 50 160 112 108 178 C64 234 32 288 0 340 Z"
        fill="url(#burgundyGradTL)"
      />

      {/* Fine champagne-gold inner & outer curves */}
      <path
        d="M0 245 C68 158 168 78 308 0"
        stroke="url(#goldArcTL)"
        strokeWidth="1.6"
        fill="none"
      />
      <path
        d="M0 375 C42 260 132 150 385 0"
        stroke="#c69660"
        strokeOpacity="0.55"
        strokeWidth="1.1"
        fill="none"
      />
    </svg>
  );
}

export function BottomRightTornCorner() {
  return (
    <svg
      className="corner-drape corner-drape--br"
      viewBox="0 0 520 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="burgundyGradBR" x1="180" y1="280" x2="520" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#77121e" />
          <stop offset="60%" stopColor="#5d0914" />
          <stop offset="100%" stopColor="#43040c" />
        </linearGradient>
        <filter id="tornShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="-2" dy="-3" stdDeviation="4" floodColor="#4b1015" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Deep burgundy base */}
      <path
        d="M110 340 C220 272 342 185 520 32 V340 H110 Z"
        fill="url(#burgundyGradBR)"
      />

      {/* Torn cream paper deckle edge overlapping the burgundy */}
      <path
        d="M82 340 L108 322 L122 325 L148 303 L172 302 L195 280 L216 278 L244 252 L262 250 L292 220 L314 218 L345 186 L362 182 L392 146 L414 139 L448 96 L468 90 L520 22 L520 0 L460 56 L425 98 L372 150 L300 212 L212 276 L92 340 Z"
        fill="#f7e7d8"
        filter="url(#tornShadow)"
      />

      {/* Gold hairline sweeping near the torn edge */}
      <path
        d="M140 340 C268 255 390 155 520 36"
        stroke="#cfa26d"
        strokeOpacity="0.8"
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M238 340 C342 270 432 192 520 112"
        stroke="#e2bc8a"
        strokeOpacity="0.45"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}

export function SparkleStar({ className = '', size = 22 }) {
  return (
    <svg
      className={`sparkle-star ${className}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M16 1 C16.7 11.2 20.8 15.3 31 16 C20.8 16.7 16.7 20.8 16 31 C15.3 20.8 11.2 16.7 1 16 C11.2 15.3 15.3 11.2 16 1 Z"
        fill="#c6975e"
      />
    </svg>
  );
}

export function HeartOutline({ className = '', size = 22 }) {
  return (
    <svg
      className={`heart-outline ${className}`}
      width={size}
      height={size}
      viewBox="0 0 32 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M16 26.5 C16 26.5 4.2 19.2 4.2 10.6 C4.2 6.6 7.3 3.8 10.8 3.8 C13.2 3.8 15.1 5.2 16 7.1 C16.9 5.2 18.8 3.8 21.2 3.8 C24.7 3.8 27.8 6.6 27.8 10.6 C27.8 19.2 16 26.5 16 26.5 Z"
        stroke="#6b111d"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NameDividerHeart() {
  return (
    <div className="name-divider" aria-hidden="true">
      <svg viewBox="0 0 360 30" fill="none" xmlns="http://www.w3.org/2000/svg" className="name-divider__svg">
        <path
          d="M10 15 C60 15 112 10 154 17"
          stroke="#753438"
          strokeOpacity="0.72"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M180 24.5 C180 24.5 169.5 18 169.5 11.2 C169.5 7.8 172.1 5.5 175.1 5.5 C177.2 5.5 179.1 6.8 180 8.6 C180.9 6.8 182.8 5.5 184.9 5.5 C187.9 5.5 190.5 7.8 190.5 11.2 C190.5 18 180 24.5 180 24.5 Z"
          stroke="#680e1a"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M206 16 C248 16 300 20 338 11 C348 8.5 349 2 340 2 C333 2 331 8 337 11"
          stroke="#753438"
          strokeOpacity="0.72"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function PolaroidOrbitLoops() {
  return (
    <svg
      className="polaroid-orbit"
      viewBox="0 0 1100 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse
        cx="550"
        cy="190"
        rx="505"
        ry="145"
        transform="rotate(-5 550 190)"
        stroke="#c59761"
        strokeOpacity="0.48"
        strokeWidth="1.3"
      />
      <ellipse
        cx="550"
        cy="195"
        rx="465"
        ry="165"
        transform="rotate(3 550 195)"
        stroke="#d8b07e"
        strokeOpacity="0.35"
        strokeWidth="1.1"
      />
    </svg>
  );
}

export function FloatingPetals() {
  const petals = [
    { left: '8%', delay: '0s', duration: '18s', size: 14, color: '#e5aeb0' },
    { left: '22%', delay: '4s', duration: '22s', size: 11, color: '#d7989b' },
    { left: '48%', delay: '2s', duration: '20s', size: 13, color: '#f0c5c2' },
    { left: '72%', delay: '6s', duration: '24s', size: 12, color: '#deb0b2' },
    { left: '88%', delay: '1.5s', duration: '19s', size: 15, color: '#e8b9b7' },
    { left: '34%', delay: '9s', duration: '23s', size: 10, color: '#8a1f2d' }
  ];

  return (
    <div className="floating-petals" aria-hidden="true">
      {petals.map((p, idx) => (
        <span
          key={idx}
          className="floating-petal"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            width: `${p.size}px`,
            height: `${p.size * 1.25}px`,
            background: p.color
          }}
        />
      ))}
    </div>
  );
}
