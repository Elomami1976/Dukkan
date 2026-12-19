# قائمة التحقق للإصدار

- [ ] تثبيت نظيف على Windows 10/11.
- [ ] إعداد النشاط وحساب المدير.
- [ ] إنشاء منتج وتصنيف ووحدة وباركود.
- [ ] إدخال مخزون افتتاحي ثم بيع نقدي وآجل.
- [ ] التحقق من رصيد العميل والدفعة.
- [ ] شراء من مورد والتحقق من زيادة المخزون.
- [ ] مرتجع بيع ومرتجع شراء.
- [ ] تسجيل مصروف ومراجعة التقرير.
- [ ] طباعة 80mm وA4 وتصدير CSV/PDF.
- [ ] إنشاء نسخة احتياطية واسترجاعها على تثبيت نظيف.
- [ ] تشغيل دون إنترنت.
- [ ] التحقق من صلاحيات Admin وCashier.

## Dashboard redesign verification — 2026-10-27

- Passed: 40 unit/transaction tests, including 11 analytics cases and 2 dashboard permission/preference cases. The date-focused suite passed again after rejecting impossible legacy dates.
- Passed: 3 browser scenarios in isolated Microsoft Edge contexts, covering KPI values, reporting filters, navigation, saved customization, cashier access, RTL, reduced motion, no external requests, offline interaction, and 1440/1024/390px widths.
- Passed: ESLint, TypeScript and production Vite build.
- Passed: direct SQLite migration/reopen integrity and snapshot-preservation check using an in-memory fixture, without touching a business database.
- Actual application screenshot: docs/assets/dashboard-glass-desktop.png, using explicitly labeled isolated test records.
- Initial local attempt (superseded by successful CI validation): BLOCKED. The installed Visual Studio 2015 linker failed with LNK1107 and LNK2019. The verified Microsoft Build Tools 2022 installer exited with code 1602. No new installer was produced; no native startup or installation was validated.
- Passed on Windows CI: frontend checks, browser tests, native database/authorization tests, NSIS build, automated install and launch smoke check.
- Website and v1.1.1 installer published. [Build evidence](https://github.com/Elomami1976/Dukkan/actions/runs/40563018411). The unchecked manual checklist above remains unverified.

## فحص 1.1.2 — إقفال السنة المالية وزر التحديث

**لا يُنفَّذ على جهاز عمل.** بيئة Windows معزولة فقط، وببيانات `tests/fixtures/Dukkan-Sample-Data.json` لا ببيانات محل حقيقي.

المثبّت: `Dukkan_1.1.2_x64-setup.exe` من مرفق `Dukkan-Windows-build` في [تشغيل 50452028680](https://github.com/Elomami1976/Dukkan/actions/runs/50452028680). ومثبّت 1.1.1 من [إصدار v1.1.1](https://github.com/Elomami1976/Dukkan/releases/tag/v1.1.1).

البيانات التجريبية فترتها القديمة `2026-01-01 → 2026-12-18`، أي **انتهت أمس بتوقيت UTC**، فالإقفال متاح دون تغيير ساعة النظام. وما يجب أن يبقى بعد الترقية والاسترجاع:

| البند | القيمة |
|---|---|
| مبيعات الفترة القديمة | 15٬000 نقدي + 24٬000 آجل |
| رصيد العميل (مستحق للمحل) | 14٬000 |
| رصيد المورد (مستحق عليه) | 60٬000 |
| المخزون | أرز 37، زيت 16 |

### الترقية

- [ ] ثبّت 1.1.1 في البيئة المعزولة، وأكمل الإعداد، واسترجع `tests/fixtures/Dukkan-Sample-Data.json` من الإعدادات.
- [ ] تحقق من مطابقة الجدول أعلاه قبل الترقية.
- [ ] أغلق Dukkan، ثم شغّل `Dukkan_1.1.2_x64-setup.exe` فوقه.
- [ ] افتح التطبيق: يعرض الشريط الجانبي `v1.1.2`، والجدول أعلاه مطابق كما هو.

### حارس الإقفال المبكر

- [ ] الإعدادات ← السنة المالية: زر «إنهاء السنة» **متاح** للفترة القديمة (انتهت أمس).
- [ ] أضف فترة جديدة: `2026-12-19 → 2027-12-18` بالضبط. يجب أن تُقبل.
- [ ] أضف فترة ثانية متداخلة: يجب أن تُرفض برسالة تداخل.
- [ ] سجّل بيعًا اليوم: يُقبل ويُنسب إلى الفترة الجديدة.

### تبنّي الفترة المضافة يدويًا

- [ ] أنشئ نسخة احتياطية، ثم أقفل الفترة القديمة من المعالج.
- [ ] **يجب ألا تظهر** رسالة «لا يطابق نطاقها»: المعالج يتبنّى الفترة المضافة.
- [ ] عدد الفترات بعد الإقفال **اثنتان** لا ثلاث، والجديدة ما زالت «مفتوحة» وبنفس اسمها.
- [ ] بيع اليوم ما زال في الفترة الجديدة، ولم يدخل في أرقام الفترة المُقفلة.
- [ ] الفترة القديمة صارت «مغلقة نهائيًا»، وزر إعادة فتحها غير متاح.

### الاسترجاع

- [ ] استرجع `Dukkan-Sample-Data.json` مرة أخرى فوق الحالة الحالية.
- [ ] الجدول أعلاه يعود كما هو، والفترة القديمة تعود «مفتوحة».

### زر فحص التحديثات

- [ ] الإعدادات ← إصدار البرنامج: يعرض `1.1.2`.
- [ ] **مع اتصال:** اضغط «فحص التحديثات». المتوقَّع «تستخدم أحدث إصدار منشور» لأن أحدث منشور `v1.1.1` أقدم من المثبَّت. هذا يثبت أن الطلب نفذ فعلًا عبر سياسة أمان المحتوى.
- [ ] **بلا اتصال:** افصل شبكة البيئة المعزولة واضغط الزر. المتوقَّع رسالة تعذّر الاتصال مع عرض رابط صفحة الإصدارات.
- [ ] تأكد أن بقية التطبيق يعمل بلا اتصال: بيع وشراء وتقارير.

**لم يُختبر ولن يُختبر في هذه الجولة:** حالة «يتوفر إصدار أحدث» وزر **نسخ الرابط**. لا تظهران إلا إذا كان المنشور على GitHub أحدث من المثبَّت، ولا يُنشر إصدار لمجرد إظهارهما. منطقهما مغطّى باختبارات الوحدة باستبدال `fetch` فقط.
