import { useState, type FormEvent } from 'react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Heart, Send, Sparkles } from 'lucide-react';
import type { AttendanceStatus, Lang, WishEntry } from '../types';
import { attendanceLabelAr } from '../utils/wishes';

interface GuestbookSectionProps {
  lang: Lang;
  wishes: WishEntry[];
  onSubmitWish: (payload: {
    name: string;
    attendance: AttendanceStatus;
    message: string;
  }) => Promise<void>;
}

export function GuestbookSection({ lang, wishes, onSubmitWish }: GuestbookSectionProps) {
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justSent, setJustSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanMsg || submitting) return;

    setSubmitting(true);
    try {
      await onSubmitWish({
        name: cleanName,
        attendance,
        message: cleanMsg,
      });
      setName('');
      setMessage('');
      setJustSent(true);

      confetti({
        particleCount: 40,
        spread: 65,
        origin: { y: 0.72 },
        colors: ['#c39a54', '#e7ce99', '#5e1d37', '#a12537'],
        scalar: 0.85,
      });

      setTimeout(() => setJustSent(false), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="guestbook-box" aria-label={lang === 'ar' ? 'دفتر التهاني' : 'Guestbook'}>
      <div className="guestbook-header">
        <h3 className="guestbook-title">
          {lang === 'ar' ? 'اتركوا لنا رسالة من القلب' : 'Leave Us a Heartfelt Wish'}
        </h3>
        <p className="guestbook-sub">
          {lang === 'ar'
            ? 'كلماتكم ودعواتكم الصادقة ستبقى أجمل ذكرى نحتفظ بها دائماً'
            : 'Your warm wishes and prayers will forever be our sweetest keepsake'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-label" htmlFor="guest-name">
            {lang === 'ar' ? 'الاسم الكريم' : 'Your Name'}
          </label>
          <input
            id="guest-name"
            type="text"
            className="form-input"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'ar' ? 'مثال: أحمد محمود' : 'e.g. Ahmed Mahmoud'}
          />
        </div>

        <div className="form-field">
          <span className="form-label">
            {lang === 'ar' ? 'حالة الحضور' : 'Attendance'}
          </span>
          <div className="attendance-pills">
            <button
              type="button"
              className={`pill-choice ${attendance === 'attending' ? 'active' : ''}`}
              onClick={() => setAttendance('attending')}
            >
              {lang === 'ar' ? 'سأحضر بكل سرور 💍' : 'Joyfully Attending 💍'}
            </button>
            <button
              type="button"
              className={`pill-choice ${attendance === 'prayers' ? 'active' : ''}`}
              onClick={() => setAttendance('prayers')}
            >
              {lang === 'ar' ? 'معكم بقلبي ودعواتي 🤍' : 'With You in Prayers 🤍'}
            </button>
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="guest-message">
            {lang === 'ar' ? 'رسالتك لعبدالرحمن ورضوى' : 'Your Message to Abdelrahman & Radwa'}
          </label>
          <textarea
            id="guest-message"
            className="form-textarea"
            required
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'اكتب تهنئتك ودعواتك الجميلة للعروسين...'
                : 'Write your heartfelt blessing and wishes...'
            }
          />
        </div>

        <div className="form-submit-wrap">
          <button type="submit" className="btn-primary-wine" disabled={submitting}>
            <Send size={17} />
            <span>
              {submitting
                ? lang === 'ar'
                  ? 'جاري الإرسال...'
                  : 'Sending...'
                : lang === 'ar'
                  ? 'إرسال التهنئة للعروسين'
                  : 'Send Your Wish'}
            </span>
          </button>

          {justSent && (
            <div className="toast-success" role="status">
              <CheckCircle2 size={17} />
              <span>
                {lang === 'ar'
                  ? 'وصلت تهنئتك بكل حب وسُجّلت للعروسين ✨'
                  : 'Your wish has been warmly received & saved ✨'}
              </span>
            </div>
          )}
        </div>
      </form>

      {wishes.length > 0 && (
        <div className="wishes-wall">
          <div className="wishes-wall-title">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={15} />
              {lang === 'ar' ? 'سجل التهاني والمحبة' : 'Wishes Wall'}
            </span>
            <span style={{ fontSize: 12, opacity: 0.75 }}>
              {wishes.length} {lang === 'ar' ? 'رسالة' : wishes.length === 1 ? 'wish' : 'wishes'}
            </span>
          </div>

          <div className="wishes-list">
            {wishes.map((w) => (
              <div className="wish-card" key={w.id}>
                <div className="wish-top">
                  <span className="wish-author">
                    <Heart
                      size={12}
                      fill="#a12537"
                      color="#a12537"
                      style={{ marginInlineEnd: 5, verticalAlign: '-1px' }}
                    />
                    {w.name}
                  </span>
                  <span className="wish-badge">
                    {lang === 'ar'
                      ? attendanceLabelAr(w.attendance)
                      : w.attendance === 'attending'
                        ? 'Attending 💍'
                        : 'In Prayers 🤍'}
                  </span>
                </div>
                <p className="wish-text">{w.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
