import type { CSSProperties } from 'react';

const PETALS = [
  { left: '8%', size: 11, duration: '13s', delay: '0s', drift: '45px' },
  { left: '22%', size: 9, duration: '16s', delay: '3s', drift: '-35px' },
  { left: '38%', size: 12, duration: '14s', delay: '1.5s', drift: '60px' },
  { left: '56%', size: 10, duration: '15s', delay: '4.5s', drift: '-50px' },
  { left: '72%', size: 13, duration: '12.5s', delay: '2s', drift: '35px' },
  { left: '86%', size: 9, duration: '17s', delay: '6s', drift: '-40px' },
  { left: '15%', size: 10, duration: '18s', delay: '7.5s', drift: '55px' },
  { left: '64%', size: 11, duration: '14.5s', delay: '9s', drift: '-30px' },
];

const SPARKLES = [
  { left: '14%', top: '18%', size: 5, duration: '4.2s', delay: '0.4s' },
  { left: '82%', top: '14%', size: 6, duration: '5s', delay: '1.2s' },
  { left: '28%', top: '42%', size: 4, duration: '3.8s', delay: '2.1s' },
  { left: '76%', top: '52%', size: 5, duration: '4.6s', delay: '0.8s' },
  { left: '18%', top: '76%', size: 6, duration: '5.4s', delay: '1.9s' },
  { left: '88%', top: '80%', size: 4, duration: '4.1s', delay: '2.7s' },
  { left: '48%', top: '24%', size: 5, duration: '4.8s', delay: '3.1s' },
];

export function AmbientBackdrop() {
  return (
    <>
      <div className="gold-frame" aria-hidden="true" />

      {/* Top-Left Floral Botanical Ornament */}
      <svg className="corner-ornament corner-tl" viewBox="0 0 170 150" aria-hidden="true">
        <defs>
          <g id="royal-blossom">
            <g fill="#f5d5d8" stroke="#d89da6" strokeWidth=".8">
              <ellipse cx="0" cy="-11" rx="7" ry="11" />
              <ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(72)" />
              <ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(144)" />
              <ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(216)" />
              <ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(288)" />
            </g>
            <circle r="4.5" fill="#c99c4e" />
            <circle r="2" fill="#f7e3b2" />
          </g>
        </defs>
        <path d="M0 60 C40 55 70 40 110 8" stroke="#9eaf80" strokeWidth="1.6" fill="none" />
        <path
          d="M30 56c6-10 16-12 22-10-6 8-14 12-22 10zM70 38c4-11 14-14 20-13-5 9-12 13-20 13zM20 30c10 2 15 10 15 16-9-2-15-8-15-16z"
          fill="#b4c496"
        />
        <use href="#royal-blossom" transform="translate(38 34) scale(1.45)" />
        <use href="#royal-blossom" transform="translate(95 20) scale(1.12)" />
        <use href="#royal-blossom" transform="translate(15 88) scale(.96)" />
        <circle cx="130" cy="14" r="2.2" fill="#d9bd8c" />
        <circle cx="64" cy="70" r="1.8" fill="#d9bd8c" />
      </svg>

      {/* Top-Right Golden Stardust */}
      <svg className="corner-ornament corner-tr" viewBox="0 0 90 70" aria-hidden="true">
        <g fill="#c49c57" opacity="0.85">
          <circle cx="20" cy="14" r="1.6" />
          <circle cx="34" cy="8" r="1.2" />
          <circle cx="48" cy="20" r="2" />
          <circle cx="62" cy="10" r="1.3" />
          <circle cx="74" cy="26" r="1.7" />
          <circle cx="56" cy="34" r="1.1" />
          <circle cx="80" cy="44" r="1.4" />
          <circle cx="40" cy="30" r="1" />
          <circle cx="68" cy="52" r="1" />
        </g>
      </svg>

      {/* Bottom-Right Golden Olive Branch */}
      <svg className="corner-ornament corner-br" viewBox="0 0 80 160" aria-hidden="true">
        <g fill="none" stroke="#c49c57" strokeWidth="1.4" opacity="0.75">
          <path d="M40 160 C42 110 46 60 60 6" />
        </g>
        <g fill="none" stroke="#c49c57" strokeWidth="1.1" opacity="0.75">
          <path d="M42 140c-14-4-20-14-20-20 10 2 18 10 20 20zM43 120c14-4 22-14 22-22-12 4-20 12-22 22zM45 98c-14-4-20-14-20-20 10 2 18 10 20 20zM47 78c14-4 20-14 20-22-12 4-18 12-20 22zM50 58c-12-4-18-12-18-18 9 2 16 8 18 18zM54 38c12-4 17-12 17-19-10 3-15 10-17 19z" />
        </g>
      </svg>

      {/* Floating Petals & Shimmering Gold Dust */}
      <div className="ambient-layer" aria-hidden="true">
        {PETALS.map((p, idx) => (
          <div
            key={`petal-${idx}`}
            className="petal"
            style={
              {
                left: p.left,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 1.25)}px`,
                animationDuration: p.duration,
                animationDelay: p.delay,
                '--drift-x': p.drift,
              } as CSSProperties
            }
          />
        ))}
        {SPARKLES.map((s, idx) => (
          <div
            key={`sparkle-${idx}`}
            className="gold-dust"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDuration: s.duration,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>
    </>
  );
}
