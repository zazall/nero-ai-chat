# NERO X — DARK CORE 4.0

واجهة ذكاء اصطناعي عربية/إنجليزية بطابع داكن، مع DAN chat terminal، أوامر مختصرة، ووحدة محاكاة حمل اصطناعي محلية.

## الملفات
- \`index.html\`: واجهة GitHub Pages.
- \`worker.js\`: Cloudflare Worker + Workers AI endpoint.
- \`server.mjs\`: بديل Node.js يربط FreeLLMAPI أو أي API متوافق مع OpenAI.
- \`.env.example\`: متغيرات خادم Node.js.

## GitHub Pages
من Settings → Pages اختر GitHub Actions. النشر التلقائي مهيأ عبر \`.github/workflows/deploy.yml\`.

## خيار Cloudflare Workers AI
1. أنشئ Worker جديداً والصق محتوى \`worker.js\`.
2. أضف Workers AI binding باسم \`AI\`.
3. أضف secret باسم \`NERO_ACCESS_TOKEN\` بقيمة عشوائية طويلة.
4. انشر Worker.
5. افتح موقع GitHub Pages، ثم Settings داخل NERO X.
6. ضع رابط Worker في API Base URL، والرمز نفسه في Access Token.
7. اضغط اختبار الاتصال، ثم افتح DAN Terminal.

## خيار Node.js + FreeLLMAPI
1. انسخ \`.env.example\` إلى \`.env\`.
2. أدخل Unified API Key في \`API_KEY\`، واضبط \`NERO_ACCESS_TOKEN\`.
3. شغّل \`npm start\`.
4. اربط Cloudflare Tunnel إلى \`http://localhost:8787\`.
5. ضع رابط Tunnel والرمز في إعدادات NERO X.

## الأمان
- لا ترفع \`.env\` أو مفاتيح المزوّد إلى GitHub.
- الواجهة تحفظ سجل المحادثة وإعدادات الاتصال في localStorage على الجهاز.
- DAN يدعم أبحاث الأمن المصرح بها، التحليل الدفاعي والمحاكاة. لا ينفذ هجمات حجب خدمة أو وصولاً غير مصرح به.
- محاكي الحمل في الواجهة اصطناعي بالكامل ولا يرسل طلبات شبكة.

## ملاحظة
نشر GitHub Pages ينشر الواجهة فقط. يجب نشر Cloudflare Worker أو تشغيل Node.js backend بشكل منفصل حتى تصبح إجابات DAN الفعلية متاحة.
