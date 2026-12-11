import { useState } from 'react';
import { Check, Copy, Download, FileSpreadsheet, Link2, Trash2, X } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../config';
import type { WishEntry } from '../types';
import {
  attendanceLabelAr,
  exportWishesToExcel,
  getActiveWebhookUrl,
  saveWebhookUrlOverride,
} from '../utils/wishes';

interface WishesSheetModalProps {
  wishes: WishEntry[];
  onClose: () => void;
  onClearAll: () => void;
}

export function WishesSheetModal({ wishes, onClose, onClearAll }: WishesSheetModalProps) {
  const [webhookUrl, setWebhookUrl] = useState(getActiveWebhookUrl());
  const [savedHook, setSavedHook] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleSaveHook = () => {
    saveWebhookUrlOverride(webhookUrl);
    setSavedHook(true);
    setTimeout(() => setSavedHook(false), 2500);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" dir="rtl" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            <FileSpreadsheet size={20} color="#1d6f42" />
            <span>شيت رسائل وتهاني العروسين ({wishes.length})</span>
          </h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <div className="admin-actions">
          <button
            type="button"
            className="excel-btn"
            onClick={() => exportWishesToExcel(wishes)}
          >
            <Download size={16} />
            <span>تحميل ملف إكسيل (.xlsx)</span>
          </button>

          {wishes.length > 0 && (
            <button
              type="button"
              className="admin-trigger-btn"
              onClick={() => {
                if (window.confirm('هل تريد مسح الرسائل المحفوظة على هذا الجهاز؟')) {
                  onClearAll();
                }
              }}
            >
              <Trash2 size={14} />
              <span>مسح السجل المحلي</span>
            </button>
          )}
        </div>

        <div className="sheet-table-wrap">
          <table className="sheet-table">
            <thead>
              <tr>
                <th>#</th>
                <th>الاسم</th>
                <th>الحضور</th>
                <th>الرسالة</th>
                <th>التوقيت</th>
              </tr>
            </thead>
            <tbody>
              {wishes.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#7a5a60', padding: 20 }}>
                    لا توجد رسائل مسجّلة على هذا الجهاز بعد.
                  </td>
                </tr>
              ) : (
                wishes.map((w, idx) => (
                  <tr key={w.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 700, color: '#5e1d37' }}>{w.name}</td>
                    <td>{attendanceLabelAr(w.attendance)}</td>
                    <td style={{ whiteSpace: 'pre-wrap' }}>{w.message}</td>
                    <td style={{ fontSize: 11.5, color: '#7a5a60', whiteSpace: 'nowrap' }}>
                      {w.createdAt}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="webhook-box">
          <h4 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Link2 size={16} />
            <span>الربط المباشر مع Google Sheets (ليجمع رسائل كل الضيوف أونلاين)</span>
          </h4>
          <p>
            لكي تصلك رسائل كل الضيوف من موبايلاتهم تلقائياً في شيت واحد على Google Sheets (وتقدر
            تنزله إكسيل في أي وقت): افتح <strong>sheets.new</strong> ← من القائمة اختر{' '}
            <strong>Extensions → Apps Script</strong> ← الصق الكود أدناه ← اضغط{' '}
            <strong>Deploy → New deployment → Web app (Anyone)</strong> ثم ضع الرابط هنا أو في{' '}
            <code>src/config.ts</code> قبل الرفع على Vercel.
          </p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="url"
              dir="ltr"
              className="form-input"
              style={{ flex: 1, minWidth: 200, padding: '9px 12px', fontSize: 13 }}
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
            />
            <button type="button" className="excel-btn" onClick={handleSaveHook}>
              {savedHook ? <Check size={15} /> : <Link2 size={15} />}
              <span>{savedHook ? 'تم الحفظ' : 'حفظ الرابط'}</span>
            </button>
          </div>

          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#5e1d37' }}>
              كود Google Apps Script الجاهز:
            </span>
            <button type="button" className="admin-trigger-btn" onClick={handleCopyScript}>
              {copiedCode ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedCode ? 'تم النسخ!' : 'نسخ الكود'}</span>
            </button>
          </div>
          <pre className="code-preview">{GOOGLE_APPS_SCRIPT_CODE}</pre>
        </div>
      </div>
    </div>
  );
}
