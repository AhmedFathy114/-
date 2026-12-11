import * as XLSX from 'xlsx';
import { INVITATION_CONFIG } from '../config';
import type { WishEntry } from '../types';

const STORAGE_KEY = 'ar_engagement_wishes_v1';
const WEBHOOK_OVERRIDE_KEY = 'ar_engagement_sheets_webhook_v1';

export function getActiveWebhookUrl(): string {
  try {
    const saved = localStorage.getItem(WEBHOOK_OVERRIDE_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage access errors
  }
  return INVITATION_CONFIG.sheetsWebhookUrl.trim();
}

export function saveWebhookUrlOverride(url: string): void {
  try {
    const clean = url.trim();
    if (!clean) {
      localStorage.removeItem(WEBHOOK_OVERRIDE_KEY);
    } else {
      localStorage.setItem(WEBHOOK_OVERRIDE_KEY, clean);
    }
  } catch {
    // ignore
  }
}

export function loadWishes(): WishEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWishes(wishes: WishEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // ignore quota errors
  }
}

export function attendanceLabelAr(status: WishEntry['attendance']): string {
  return status === 'attending' ? 'سأحضر بكل سرور 💍' : 'معكم بقلبي ودعواتي 🤍';
}

export async function syncWishToGoogleSheets(entry: WishEntry): Promise<boolean> {
  const url = getActiveWebhookUrl();
  if (!url) return false;

  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        createdAt: entry.createdAt,
        name: entry.name,
        attendance: attendanceLabelAr(entry.attendance),
        message: entry.message,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export function exportWishesToExcel(wishes: WishEntry[]): void {
  const rows = wishes.map((w, idx) => ({
    '#': idx + 1,
    'الاسم': w.name,
    'حالة الحضور': attendanceLabelAr(w.attendance),
    'الرسالة': w.message,
    'التاريخ والوقت': w.createdAt,
  }));

  const worksheet = XLSX.utils.json_to_sheet(
    rows.length > 0
      ? rows
      : [
          {
            '#': '',
            'الاسم': 'لا توجد رسائل بعد',
            'حالة الحضور': '',
            'الرسالة': '',
            'التاريخ والوقت': '',
          },
        ]
  );

  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 24 },
    { wch: 52 },
    { wch: 24 },
  ];

  // Enable RTL sheet view in Excel
  worksheet['!views'] = [{ rightToLeft: true }];

  const workbook = XLSX.utils.book_new();
  workbook.Workbook = { Views: [{ RTL: true }] };
  XLSX.utils.book_append_sheet(workbook, worksheet, 'رسائل التهنئة');

  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `رسائل-خطوبة-عبدالرحمن-ورضوى-${today}.xlsx`);
}
