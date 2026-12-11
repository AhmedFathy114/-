import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { INVITATION_CONFIG } from '../config';
import type { Lang } from '../types';

interface EnvelopeIntroProps {
  lang: Lang;
  onStartMusic: () => void;
  onOpened: () => void;
}

export function EnvelopeIntro({ lang, onStartMusic, onOpened }: EnvelopeIntroProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const envRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.intro-bismillah, .intro-label', {
        y: -16,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power2.out',
      });
      gsap.from(envRef.current, {
        y: 42,
        opacity: 0,
        scale: 0.95,
        duration: 1.05,
        delay: 0.18,
        ease: 'power3.out',
      });
      gsap.from(btnRef.current, {
        y: 22,
        opacity: 0,
        duration: 0.85,
        delay: 0.45,
        ease: 'power2.out',
      });
      gsap.to(sealRef.current, {
        scale: 1.06,
        duration: 1.3,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    onStartMusic();

    // Luxury burgundy & champagne gold confetti celebration
    confetti({
      particleCount: 55,
      spread: 75,
      origin: { y: 0.58 },
      colors: ['#c39a54', '#e7ce99', '#5e1d37', '#a12537', '#fff8ee'],
      scalar: 0.9,
      ticks: 160,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        onOpened();
      },
    });

    tl.to(btnRef.current, { opacity: 0.4, scale: 0.94, duration: 0.2 })
      .to(
        sealRef.current,
        { scale: 0, opacity: 0, rotation: -70, duration: 0.45, ease: 'back.in(2)' },
        0
      )
      .to(flapRef.current, { rotationX: 180, duration: 0.78, ease: 'power2.inOut' }, 0.32)
      .set(flapRef.current, { zIndex: 0 }, 0.72)
      .to(letterRef.current, { y: '-54%', duration: 0.78, ease: 'power2.out' }, 0.98)
      .to(
        [envRef.current, '.intro-bismillah', '.intro-label', btnRef.current],
        { opacity: 0, y: -24, duration: 0.48, ease: 'power2.in' },
        1.78
      );
  };

  return (
    <section className="intro-screen" ref={rootRef}>
      <p className="intro-bismillah">
        {lang === 'ar' ? 'بسم الله الرحمن الرحيم' : 'In the Name of Allah, Most Gracious, Most Merciful'}
      </p>
      <p className="intro-label">
        {lang === 'ar' ? 'دعوة خطوبة' : 'Engagement Invitation'}
      </p>

      <div
        className="envelope-wrap"
        ref={envRef}
        onClick={handleOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleOpen();
        }}
        aria-label={lang === 'ar' ? 'افتح ظرف الدعوة' : 'Open invitation envelope'}
      >
        <div className="env-body" />
        <div className="env-liner" />

        <div className="env-letter" ref={letterRef}>
          <span className="env-letter-title">
            {lang === 'ar'
              ? `${INVITATION_CONFIG.couple.groomAr} و ${INVITATION_CONFIG.couple.brideAr}`
              : `${INVITATION_CONFIG.couple.groomEn} & ${INVITATION_CONFIG.couple.brideEn}`}
          </span>
          <span className="env-letter-date">26 · 12 · 2026</span>
        </div>

        <div className="env-pocket" />

        <svg
          className="env-pocket-lines"
          viewBox="0 0 380 264"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 264 L190 148 L380 264"
            fill="none"
            stroke="rgba(195,154,84,.45)"
            strokeWidth="1.2"
          />
        </svg>

        <div className="env-flap" ref={flapRef}>
          <svg viewBox="0 0 380 166" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="royalFlapGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#faf0e6" />
                <stop offset="100%" stopColor="#e8d1bf" />
              </linearGradient>
            </defs>
            <path d="M0 0 L380 0 L190 166 Z" fill="url(#royalFlapGrad)" />
            <path
              d="M0 0 L190 166 L380 0"
              fill="none"
              stroke="#c39a54"
              strokeWidth="1.8"
            />
          </svg>
        </div>

        <div className="wax-seal" ref={sealRef}>
          {INVITATION_CONFIG.couple.monogram}
        </div>
      </div>

      <button
        type="button"
        className="open-btn"
        ref={btnRef}
        onClick={handleOpen}
        disabled={opening}
      >
        <Sparkles size={18} />
        <span>{lang === 'ar' ? 'افتح الدعوة' : 'Open Invitation'}</span>
      </button>
    </section>
  );
}
