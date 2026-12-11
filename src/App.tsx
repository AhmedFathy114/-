import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  CalendarPlus,
  Globe,
  Heart,
  MapPin,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { INVITATION_CONFIG } from './config';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { GuestbookSection } from './components/GuestbookSection';
import { WishesSheetModal } from './components/WishesSheetModal';
import { useYouTubeMusic } from './hooks/useYouTubeMusic';
import type { AttendanceStatus, Lang, WishEntry } from './types';
import { loadWishes, saveWishes, syncWishToGoogleSheets } from './utils/wishes';

const toArabicDigits = (value: string) =>
  value.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

function computeCountdown(targetMs: number) {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { finished: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSec = Math.floor(diff / 1000);
  return {
    finished: false,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}

export function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [isOpened, setIsOpened] = useState(false);
  const [wishes, setWishes] = useState<WishEntry[]>(() => loadWishes());
  const [showAdminModal, setShowAdminModal] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('admin') === '1';
    } catch {
      return false;
    }
  });

  const targetMs = useMemo(
    () => new Date(INVITATION_CONFIG.event.targetDateISO).getTime(),
    []
  );
  const [countdown, setCountdown] = useState(() => computeCountdown(targetMs));

  const cardScrollRef = useRef<HTMLElement | null>(null);
  const paperRef = useRef<HTMLElement | null>(null);
  const autoScrollRafRef = useRef<number | null>(null);

  const { isPlaying, play: playMusic, toggle: toggleMusic } = useYouTubeMusic();

  // Sync HTML lang/dir/class
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('lang-en', lang === 'en');
  }, [lang]);

  // Live countdown ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(targetMs));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollRafRef.current !== null) {
      cancelAnimationFrame(autoScrollRafRef.current);
      autoScrollRafRef.current = null;
    }
  }, []);

  // Card entrance animation + gentle auto-scroll when opened
  useEffect(() => {
    if (!isOpened) return;

    const cardEl = cardScrollRef.current;
    if (cardEl) cardEl.scrollTop = 0;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        paperRef.current,
        { y: 46, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }
      );
      gsap.from('.reveal-item', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power2.out',
      });
    }, cardScrollRef);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let startTimeout: number | null = null;

    if (!reduceMotion && cardEl) {
      startTimeout = window.setTimeout(() => {
        let y = cardEl.scrollTop;
        let t0: number | null = null;
        let last: number | null = null;

        const step = (ts: number) => {
          if (t0 === null) {
            t0 = ts;
            last = ts;
          }
          const dt = Math.min(ts - (last ?? ts), 50);
          last = ts;
          const speed = 0.042 * Math.min(1, (ts - t0) / 1600);
          y += dt * speed;
          cardEl.scrollTop = y;

          if (y >= cardEl.scrollHeight - cardEl.clientHeight - 2) {
            autoScrollRafRef.current = null;
            return;
          }
          autoScrollRafRef.current = requestAnimationFrame(step);
        };

        autoScrollRafRef.current = requestAnimationFrame(step);
      }, 1700);
    }

    return () => {
      ctx.revert();
      if (startTimeout !== null) clearTimeout(startTimeout);
      stopAutoScroll();
    };
  }, [isOpened, stopAutoScroll]);

  const formatNum = (n: number, pad = false) => {
    const str = pad ? String(n).padStart(2, '0') : String(n);
    return lang === 'ar' ? toArabicDigits(str) : str;
  };

  const handleSubmitWish = async (payload: {
    name: string;
    attendance: AttendanceStatus;
    message: string;
  }) => {
    const newEntry: WishEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: payload.name,
      attendance: payload.attendance,
      message: payload.message,
      createdAt: new Date().toLocaleString('ar-EG', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const synced = await syncWishToGoogleSheets(newEntry);
    const entryWithSync: WishEntry = { ...newEntry, syncedToSheet: synced };

    setWishes((prev) => {
      const next = [entryWithSync, ...prev];
      saveWishes(next);
      return next;
    });
  };

  const handleClearWishes = () => {
    setWishes([]);
    saveWishes([]);
  };

  return (
    <div className="stage">
      <div className="sheet">
        <AmbientBackdrop />

        {!isOpened ? (
          <EnvelopeIntro
            lang={lang}
            onStartMusic={playMusic}
            onOpened={() => setIsOpened(true)}
          />
        ) : (
          <>
            <button
              type="button"
              className="top-close-btn"
              onClick={() => {
                stopAutoScroll();
                setIsOpened(false);
              }}
              aria-label={lang === 'ar' ? 'رجوع للظرف' : 'Back to envelope'}
              title={lang === 'ar' ? 'إعادة فتح الظرف' : 'Replay envelope'}
            >
              <RotateCcw size={18} />
            </button>

            <main
              className="card-scroll"
              ref={cardScrollRef}
              onWheel={stopAutoScroll}
              onTouchStart={stopAutoScroll}
              onPointerDown={stopAutoScroll}
            >
              <article className="paper-card" ref={paperRef}>
                {/* Quranic Verse Ribbon */}
                <div className="verse-badge reveal-item">
                  {lang === 'ar'
                    ? '﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا ﴾'
                    : '“And of His signs is that He created for you mates from yourselves”'}
                </div>

                {/* Arched Royal Portrait */}
                <div className="portrait-stage reveal-item">
                  <div className="portrait-arch">
                    <div className="portrait-inner">
                      <img
                        src="/couple.webp"
                        alt={lang === 'ar' ? 'عبدالرحمن ورضوى' : 'Abdelrahman & Radwa'}
                        className="portrait-img"
                      />
                      <div className="portrait-vignette" />
                    </div>
                  </div>
                  <div className="portrait-crest" aria-hidden="true">
                    {INVITATION_CONFIG.couple.monogram}
                  </div>
                </div>

                {/* Hosts & Couple Names */}
                <p className="hosts-text reveal-item">
                  {lang === 'ar'
                    ? 'يتشرف أهل العروسين، كما يتشرف العروسان'
                    : 'The families of the bride and groom, together with the couple, are honored'}
                </p>

                <h1 className="couple-names reveal-item">
                  <span>
                    {lang === 'ar'
                      ? INVITATION_CONFIG.couple.groomAr
                      : INVITATION_CONFIG.couple.groomEn}
                  </span>
                  <span className="and-symbol">{lang === 'ar' ? 'وَ' : '&'}</span>
                  <span>
                    {lang === 'ar'
                      ? INVITATION_CONFIG.couple.brideAr
                      : INVITATION_CONFIG.couple.brideEn}
                  </span>
                </h1>

                <p className="invite-subtitle reveal-item">
                  {lang === 'ar'
                    ? 'بدعوتكم بكل حب وسرور لحضور حفل خطوبتهما ومشاركتهما فرحتهما.'
                    : 'to invite you with love and joy to their engagement party and to share in their happiness.'}
                </p>

                <div className="ornate-divider reveal-item" aria-hidden="true">
                  <span className="line" />
                  <span className="dot" />
                  <span className="diamond" />
                  <span className="dot" />
                  <span className="line" />
                </div>

                {/* Date & Live Countdown */}
                <p className="section-kicker reveal-item">
                  {lang === 'ar' ? 'موعدنا المميز' : 'Our Special Date'}
                </p>
                <p className="event-date reveal-item">
                  {lang === 'ar'
                    ? INVITATION_CONFIG.event.dateAr
                    : INVITATION_CONFIG.event.dateEn}
                </p>

                {countdown.finished ? (
                  <div className="today-banner reveal-item">
                    {lang === 'ar' ? 'النهاردة يوم الفرحة ✨' : 'Today is the Special Day! ✨'}
                  </div>
                ) : (
                  <div className="countdown-grid reveal-item">
                    <div className="count-box">
                      <b className="count-num">{formatNum(countdown.days)}</b>
                      <span className="count-label">{lang === 'ar' ? 'يوم' : 'Days'}</span>
                    </div>
                    <div className="count-box">
                      <b className="count-num">{formatNum(countdown.hours, true)}</b>
                      <span className="count-label">{lang === 'ar' ? 'ساعة' : 'Hours'}</span>
                    </div>
                    <div className="count-box">
                      <b className="count-num">{formatNum(countdown.minutes, true)}</b>
                      <span className="count-label">{lang === 'ar' ? 'دقيقة' : 'Min'}</span>
                    </div>
                    <div className="count-box">
                      <b className="count-num">{formatNum(countdown.seconds, true)}</b>
                      <span className="count-label">{lang === 'ar' ? 'ثانية' : 'Sec'}</span>
                    </div>
                  </div>
                )}

                <div className="reveal-item">
                  <a
                    href={INVITATION_CONFIG.event.googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary-gold"
                  >
                    <CalendarPlus size={16} />
                    <span>{lang === 'ar' ? 'أضف الموعد للتقويم' : 'Save to Calendar'}</span>
                  </a>
                </div>

                <div className="ornate-divider reveal-item" aria-hidden="true">
                  <span className="line" />
                  <span className="dot" />
                  <span className="diamond" />
                  <span className="dot" />
                  <span className="line" />
                </div>

                {/* Venue & Map */}
                <p className="section-kicker reveal-item">
                  {lang === 'ar' ? 'المكان' : 'Venue'}
                </p>

                <div className="venue-card reveal-item">
                  <div className="venue-row">
                    <span className="venue-pin" aria-hidden="true">
                      <MapPin size={21} />
                    </span>
                    <span className="venue-name">
                      {lang === 'ar'
                        ? INVITATION_CONFIG.event.venueAr
                        : INVITATION_CONFIG.event.venueEn}
                    </span>
                  </div>
                  <p className="venue-addr">
                    {lang === 'ar'
                      ? INVITATION_CONFIG.event.addressAr
                      : INVITATION_CONFIG.event.addressEn}
                  </p>
                  <a
                    href={INVITATION_CONFIG.event.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-wine"
                  >
                    <MapPin size={18} />
                    <span>
                      {lang === 'ar' ? 'افتح الموقع على الخريطة' : 'Open Location on Map'}
                    </span>
                  </a>
                </div>

                <div className="ornate-divider reveal-item" aria-hidden="true">
                  <span className="line" />
                  <span className="dot" />
                  <span className="diamond" />
                  <span className="dot" />
                  <span className="line" />
                </div>

                {/* Heartfelt Thank You */}
                <h2 className="thanks-title reveal-item">
                  {lang === 'ar' ? 'شكراً لحضوركم فرحتنا' : 'Thank You for Sharing Our Joy'}
                </h2>
                <p className="thanks-body reveal-item">
                  {lang === 'ar'
                    ? 'بكل الحب والامتنان، شكراً لأنكم معنا في بداية حكايتنا. وجودكم حولنا في هذا اليوم، وابتساماتكم الصادقة، ودعواتكم النابعة من القلب، هي أجمل هدية وأغلى ما يمكن أن نحصل عليه.'
                    : 'With all our love and gratitude, thank you for being with us at the beginning of our story. Your presence on this day, your sincere smiles and heartfelt prayers are the most beautiful and precious gift we could receive.'}
                </p>
                <p className="thanks-body reveal-item">
                  {lang === 'ar'
                    ? 'لقد جعلتم من يومنا هذا ذكرى دافئة لا تُنسى، وأضفتم على فرحتنا بهجة لا تكتمل إلا بكم. نحن ممتنون لكم على كل الحب والاهتمام، ونسأل الله أن يديم الأفراح في دياركم، وأن يجمعنا وإياكم دائماً على الخير.'
                    : 'You have made this day a warm, unforgettable memory and added a joy to our happiness that is only complete with you. We are grateful for all your love and care, and we pray that happiness always fills your homes and that we always gather in goodness.'}
                </p>

                <p className="signature reveal-item">
                  {lang === 'ar'
                    ? `${INVITATION_CONFIG.couple.groomAr} و ${INVITATION_CONFIG.couple.brideAr}`
                    : `${INVITATION_CONFIG.couple.groomEn} & ${INVITATION_CONFIG.couple.brideEn}`}
                </p>
                <div className="beating-heart reveal-item" aria-hidden="true">
                  <Heart size={26} fill="currentColor" />
                </div>

                <div className="ornate-divider" aria-hidden="true">
                  <span className="line" />
                  <span className="dot" />
                  <span className="diamond" />
                  <span className="dot" />
                  <span className="line" />
                </div>

                {/* Guestbook Form + Wishes Wall */}
                <GuestbookSection
                  lang={lang}
                  wishes={wishes}
                  onSubmitWish={handleSubmitWish}
                />
              </article>
            </main>
          </>
        )}

        {/* Floating Language & Music Controls */}
        <div className="fab-bar">
          <button
            type="button"
            className="fab-pill"
            onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
          >
            <Globe size={15} />
            <span>{lang === 'ar' ? 'English' : 'عربي'}</span>
          </button>

          <button
            type="button"
            className={`fab-pill ${isPlaying ? 'music-active' : ''}`}
            onClick={toggleMusic}
            aria-label={lang === 'ar' ? 'تشغيل أو إيقاف الموسيقى' : 'Toggle music'}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <>
                <span className="eq-bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>{lang === 'ar' ? 'الموسيقى' : 'Playing'}</span>
                <Volume2 size={15} />
              </>
            ) : (
              <>
                <VolumeX size={15} />
                <span>{lang === 'ar' ? 'تشغيل الأغنية' : 'Play Song'}</span>
              </>
            )}
          </button>
        </div>

        {/* Hidden YouTube Player Host */}
        <div id="yt-player-host" />
      </div>

      {showAdminModal && (
        <WishesSheetModal
          wishes={wishes}
          onClose={() => setShowAdminModal(false)}
          onClearAll={handleClearWishes}
        />
      )}
    </div>
  );
}

export default App;
