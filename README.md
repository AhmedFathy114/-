# دعوة خطوبة عبدالرحمن ورضوى 💍

دعوة خطوبة إلكترونية فاخرة باللغتين العربية والإنجليزية، مع ظرف تفاعلي بختم شمعي، أغنية الزفاف، عدّاد تنازلي، خريطة القاعة، وإضافة الموعد للتقويم، ونظام رسائل التهنئة مع تصدير Excel والربط المباشر بـ Google Sheets.

## التشغيل محلياً
```bash
npm install
npm run dev
```

## ربط رسائل الضيوف بشيت Google Sheets (إكسيل أونلاين) في دقيقة واحدة
1. افتح شيت جديد على Google Sheets: https://sheets.new
2. من القائمة العلوية اختر: **Extensions → Apps Script**
3. انسخ الكود من ملف `google-sheets-script.gs` والصقه بالكامل ثم اضغط **Save**
4. اضغط **Deploy → New deployment** واختر النوع **Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. انسخ رابط الـ **Web App URL** وضعه في:
   - `src/config.ts` داخل `sheetsWebhookUrl`
   - أو كمتغير بيئة على Vercel باسم `VITE_SHEETS_WEBHOOK_URL`

> يمكنك أيضاً تحميل جميع الرسائل المسجلة كملف **Excel (`.xlsx`)** مباشرة من زر **شيت رسائل العروسين** أسفل الدعوة أو بزيارة الرابط مضافاً إليه `?admin=1`.
