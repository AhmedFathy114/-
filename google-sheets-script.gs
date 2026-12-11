/**
 * كود ربط رسائل التهنئة بشيت Google Sheets (إكسيل أونلاين) تلقائياً
 *
 * خطوات التفعيل (دقيقة واحدة):
 * 1. افتح Google Sheets جديد من الرابط: https://sheets.new
 * 2. من القائمة العلوية اختر: Extensions -> Apps Script
 * 3. امسح الكود الموجود والصق هذا الملف بالكامل، ثم اضغط Save (Ctrl+S)
 * 4. اضغط Deploy -> New deployment -> اختر Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. اضغط Deploy ووافق على الصلاحيات، ثم انسخ رابط Web App URL
 * 6. ضع الرابط في متغير البيئة VITE_SHEETS_WEBHOOK_URL على Vercel
 *    أو مباشرة داخل src/config.ts في خاصية sheetsWebhookUrl
 *
 * بعدها أي ضيف يكتب اسمه ورسالته من موبايله هتظهر فوراً كصف جديد في الشيت!
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['التاريخ والوقت', 'الاسم', 'حالة الحضور', 'الرسالة']);
      sheet
        .getRange(1, 1, 1, 4)
        .setFontWeight('bold')
        .setBackground('#5b1d36')
        .setFontColor('#ffffff');
      sheet.setRightToLeft(true);
      sheet.setColumnWidth(1, 180);
      sheet.setColumnWidth(2, 180);
      sheet.setColumnWidth(3, 170);
      sheet.setColumnWidth(4, 420);
    }

    var data = JSON.parse(e.postData.contents);
    sheet.appendRow([
      data.createdAt || new Date().toLocaleString('ar-EG'),
      data.name || '',
      data.attendance || '',
      data.message || '',
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ status: 'ok' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: 'error', message: err.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
