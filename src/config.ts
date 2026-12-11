export const INVITATION_CONFIG = {
  couple: {
    groomAr: 'عبدالرحمن',
    brideAr: 'رضوى',
    groomEn: 'Abdelrahman',
    brideEn: 'Radwa',
    monogram: 'A&R',
  },
  event: {
    // Saturday, December 26, 2026 (start of day, Egypt time)
    targetDateISO: '2026-12-26T00:00:00+02:00',
    dateAr: 'يوم السبت ٢٦ / ١٢ / ٢٠٢٦',
    dateEn: 'Saturday, 26 December 2026',
    venueAr: 'قاعة أوركيديا',
    venueEn: 'Orchidia Hall',
    addressAr: 'مجمع رويال',
    addressEn: 'Royal Complex',
    mapUrl: 'https://maps.app.goo.gl/79nMeV3b94xNpn8g9',
    googleCalendarUrl:
      'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
      encodeURIComponent('حفل خطوبة عبدالرحمن ورضوى 💍') +
      '&dates=20261226/20261227&details=' +
      encodeURIComponent(
        'بكل الحب والسرور يسعدنا حضوركم حفل خطوبة عبدالرحمن ورضوى في قاعة أوركيديا - مجمع رويال.\nالموقع: https://maps.app.goo.gl/79nMeV3b94xNpn8g9'
      ) +
      '&location=' +
      encodeURIComponent('قاعة أوركيديا - مجمع رويال'),
  },
  music: {
    youtubeVideoId: 'TA1W-pHNKl8',
    defaultVolume: 85,
  },
  /**
   * Google Sheets Live Sync Webhook URL (Google Apps Script Web App URL).
   * Paste your deployed Apps Script URL here OR set VITE_SHEETS_WEBHOOK_URL in .env / Vercel.
   * See google-sheets-script.gs in the project root for the 1-minute setup!
   */
  sheetsWebhookUrl:
    (import.meta.env.VITE_SHEETS_WEBHOOK_URL as string | undefined) ||
    'https://script.google.com/macros/s/AKfycbx7dqyqHKY4Nqc8Jp2QHz6pE9M94QfZK8H6LSZqM7SehfpN0aP44efoh--1nJVnR1YyXA/exec',
};

export const GOOGLE_APPS_SCRIPT_CODE = `// 1. افتح Google Sheets جديد (sheets.new)
// 2. من القائمة العلوية اختر: Extensions -> Apps Script
// 3. امسح الكود الموجود والصق هذا الكود ثم اضغط Save
// 4. اضغط Deploy -> New deployment -> Web app
//    - Execute as: Me
//    - Who has access: Anyone
// 5. انسخ رابط الـ Web App وضعه في src/config.ts أو في إعدادات لوحة العروسين

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['التاريخ والوقت', 'الاسم', 'حالة الحضور', 'الرسالة']);
      sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#5b1d36').setFontColor('#ffffff');
      sheet.setRightToLeft(true);
    }

    var data = JSON.parse(e.postData.contents);
    sheet.appendRow([
      data.createdAt || new Date().toLocaleString('ar-EG'),
      data.name || '',
      data.attendance || '',
      data.message || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;
