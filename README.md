# NERO AI

واجهة دردشة عربية داكنة مستوحاة من بساطة Claude، مع سجل محادثات محلي وربط بـ FreeLLMAPI عبر خادم وسيط.

## محتويات المستودع
- `index.html`: الواجهة الأمامية، تعمل على GitHub Pages.
- `server.mjs`: خادم وسيط يحفظ مفتاح FreeLLMAPI خارج المتصفح.
- `.env.example`: إعدادات الاتصال.
- `.github/workflows/deploy.yml`: نشر الواجهة عبر GitHub Actions.

## إعداد FreeLLMAPI والخادم الوسيط

شغّل FreeLLMAPI على جهازك، وعنوان OpenAI-compatible الافتراضي هو `http://127.0.0.1:3001/v1`. أنشئ أو انسخ Unified API Key من لوحة FreeLLMAPI.

يتطلب خادم NERO Node.js 20 أو أحدث. في مجلد المشروع:
1. انسخ `.env.example` إلى `.env`.
2. ضع Unified API Key في `API_KEY`.
3. اترك `API_BASE_URL=http://127.0.0.1:3001/v1` و`API_MODEL=auto` كما هما ما لم تغيّر منفذ FreeLLMAPI أو النموذج.
4. أنشئ رمزاً عشوائياً طويلاً في `NERO_ACCESS_TOKEN`.
5. شغّل `npm start`.

اختبر الخادم بفتح `http://localhost:8787/health`. يجب أن يعرض `ok: true`.

## الوصول عبر Cloudflare Tunnel
أنشئ Tunnel يوجّه نطاق HTTPS الخاص بك إلى `http://localhost:8787`. أبقِ جهازك وFreeLLMAPI وخادم NERO وTunnel قيد التشغيل. في واجهة NERO افتح الإعدادات وأدخل رابط HTTPS الخاص بالـ Tunnel ورمز `NERO_ACCESS_TOKEN`. لا تدخل Unified API Key في المتصفح؛ يبقى داخل ملف `.env` على جهازك.

## النشر على GitHub Pages
تمت إضافة GitHub Actions workflow للنشر التلقائي عند كل تحديث على `main`. من إعدادات المستودع افتح **Settings → Pages** واختر **Build and deployment → Source: GitHub Actions** إذا لم يكن هذا الخيار مفعّلاً بعد. بعد نجاح Workflow سيظهر رابط الموقع في صفحة Pages.

## الأمان
- لا ترفع ملف `.env` أو مفاتيح FreeLLMAPI إلى GitHub.
- لا تضع Unified API Key في إعدادات الواجهة؛ استخدم فقط رمز NERO_ACCESS_TOKEN.
- غيّر `ALLOWED_ORIGIN` إلى نطاق GitHub Pages المنشور بدلاً من `*` بعد معرفة الرابط.
- GitHub Pages يستضيف الواجهة فقط. FreeLLMAPI وخادم NERO يعملان على جهازك؛ يجب أن يبقى الجهاز متصلاً بالإنترنت.
