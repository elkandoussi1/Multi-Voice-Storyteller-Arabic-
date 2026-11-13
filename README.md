<div dir="rtl">

# 🎙️ الحكواتي العربي

**حوّل قصصك العربية إلى سرد صوتي متعدد الشخصيات، داخل متصفحك، دون أي مفتاح API.**

[**جرّب التطبيق مباشرة ←**](https://elkandoussi1.github.io/Multi-Voice-Storyteller-Arabic-/)

> نسخة مستقلة تمامًا عن Gemini: لا خادم، لا تسجيل، ولا مفاتيح. النطق يتم بأصوات جهازك، والقصة تبقى محفوظة محليًا.

</div>

<div align="center">

`React 19` · `TypeScript` · `Vite 7` · `Web Speech API` · `PWA` · `RTL`

</div>

<div dir="rtl">

## ✨ ما الذي يفعله التطبيق؟

- **يقرأ القصة بأصوات متعددة:** يتعرّف على أسماء الشخصيات والحوار، ويخصّص لكل شخصية صوتًا ونبرة وسرعة مختلفة.
- **يعمل فورًا:** يبدأ السرد بمجرد الضغط على «شغّل الحكاية»، دون انتظار توليد أو رفع ملفات.
- **عربي أولًا:** واجهة من اليمين إلى اليسار، خطوط عربية، ولهجات وأدوار تناسب الحكايات العربية.
- **تثبيت كتطبيق:** يعمل كتطبيق PWA على الهاتف والحاسوب، ويُفتح دون إنترنت بعد الزيارة الأولى.
- **حفظ محلي:** النص والإعدادات وطاقم الأصوات تُحفظ في المتصفح، بلا حساب ولا خادم.
- **تصدير WAV اختياري:** ملف صوتي قابل للتنزيل والمشاركة عبر محرك محلي يعمل داخل المتصفح.

## 🚀 كيف تستخدمه؟

1. افتح [رابط التطبيق](https://elkandoussi1.github.io/Multi-Voice-Storyteller-Arabic-/).
2. اكتب قصتك، أو اختر أحد الأمثلة الجاهزة: «الحطّاب والنجمة»، «سرّ المكتبة»، «رحلة إلى القمر».
3. اضغط **شغّل الحكاية**. ستُقرأ القصة بالأصوات المتاحة على جهازك، ويمكنك تتبّع المقطع الحالي والانتقال بين المقاطع.

### كيف تجعل كل شخصية تتحدث بصوت مختلف؟

اكتب اسم الشخصية ثم نقطتين، أو ضع الحوار بين علامتي تنصيص `«…»`:

```text
الراوي: في قديم الزمان، كان هناك حطّابٌ طيّب يعيش عند أطراف الغابة.

الحطاب: لا تخافي أيتها الصغيرة، سأدفئك حتى تتعافى.

النجمة: لكنني لا أستطيع العودة إلى السماء وحدي.
```

يتعرّف التطبيق تلقائيًا على:

- **الراوي** وأسماء الشخصيات المكتوبة قبل النقطتين.
- **الحوار** الوارد بين `«...»` أو `"..."`، وينسبه إلى الشخصية التي سبقته.
- **الجنس التقريبي** من الاسم (مثل «سارة» أو «الأم») لاختيار صوت أقرب.
- **الأدوار الخاصة** مثل الطفل، أو الجدّة، أو الحكواتي، عبر إعدادات الصوت.

## 📲 تثبيت التطبيق

| الجهاز | الطريقة |
| :--- | :--- |
| **Android / Chrome** | افتح الرابط، ثم اضغط «ثبّت التطبيق» في الأعلى أو قائمة المتصفح ← «تثبيت التطبيق». |
| **iPhone / iPad / Safari** | زر المشاركة ← «إضافة إلى الشاشة الرئيسية». |
| **Windows / macOS / Chrome أو Edge** | أيقونة التثبيت في شريط العنوان، أو «ثبّت التطبيق» من داخل الصفحة. |

بعد التثبيت يعمل التطبيق في نافذة مستقلة، ويُحدّث نفسه تلقائيًا عند توفر نسخة جديدة.

## 🗣️ الأصوات على جهازك

التطبيق **لا يضمّ أصواتًا مسجّلة**، بل يستخدم محرك النطق في نظامك عبر Web Speech API:

- **Windows + Edge** يوفر عادةً أفضل مجموعة أصوات عربية (Microsoft Naayf وHamed وSalma وغيرها).
- **Android** يستخدم أصوات Google TTS المثبّتة، ويمكن إضافة لغات من إعدادات النظام ← اللغة والإدخال ← تحويل النص إلى كلام.
- **iOS / macOS** يستخدم أصوات Siri العربية المتاحة في النظام.

إذا لم يظهر سوى صوت عربي واحد، فسيُستخدم للراوي وتُميَّز الشخصيات بالسرعة والنبرة. وللحصول على تعدد صوتي حقيقي، ثبّت أصواتًا عربية إضافية من إعدادات النظام ثم اضغط **إعادة البحث عن الأصوات** داخل التطبيق.

> جودة النطق وطبيعته تختلف بين الأنظمة. التطبيق يختار أقرب صوت للجنس واللهجة المطلوبة، ويعرض بوضوح الصوت الذي سيستخدمه الراوي.

## 🎧 تصدير ملف WAV

هذه ميزة اختيارية لمن يريد ملفًا صوتيًا جاهزًا للمشاركة:

- تعمل عبر محرك **Piper** المحلي، بصوت `ar_JO-kareem-medium`.
- عند أول استخدام يُنزّل المحرك والنموذج (نحو **63 ميجابايت**) مرة واحدة، ثم يُخزَّن النموذج في المتصفح ويُعاد استخدامه دون تنزيل جديد.
- الصوت المُصدَّر **بصوت الراوي فقط**؛ أما الاستماع متعدد الشخصيات فيتم مباشرة داخل التطبيق.
- التصدير متاح للنصوص حتى **8000 حرف**، وقد يستغرق دقيقة أو أكثر على الهاتف.
- يُنصح باستخدام **Chrome أو Edge على الحاسوب** لأفضل توافق. بعض المتصفحات القديمة أو أنظمة iOS قد لا تدعم محرك التصدير.

## 🛠️ التشغيل محليًا

**المتطلبات:** Node.js 20.19+ أو 22.12+ (وأي مدير حزم حديث).

```bash
git clone https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-.git
cd Multi-Voice-Storyteller-Arabic-

npm install
npm run dev
```

يفتح خادم التطوير على `http://localhost:5173`.

### أوامر مفيدة

| الأمر | الوظيفة |
| :--- | :--- |
| `npm run dev` | تشغيل خادم التطوير مع التحديث الفوري. |
| `npm run build` | فحص TypeScript وبناء نسخة الإنتاج في `dist/`. |
| `npm run preview` | معاينة نسخة الإنتاج محليًا. |
| `npm test` | تشغيل اختبارات المحلّل والأصوات وملف WAV. |
| `npm run typecheck` | فحص الأنواع فقط. |

## 🌐 النشر على GitHub Pages

المستودع يتضمن سير عمل جاهزًا في `.github/workflows/deploy.yml`:

1. ادفع التغييرات إلى الفرع `main`.
2. من المستودع: **Settings ← Pages ← Build and deployment**.
3. اختر **Source: GitHub Actions**.
4. انتظر انتهاء سير العمل «Deploy to GitHub Pages»، ثم افتح الرابط:
   `https://elkandoussi1.github.io/Multi-Voice-Storyteller-Arabic-/`

المسارات في البناء نسبية (`base: './'`)، لذا يعمل الموقع من رابط المشروع أو من نطاق مخصص دون تعديل.

## 🔍 كيف يعمل؟

```text
نص القصة
   │
   ├─ محلّل الأدوار (scriptParser)
   │     ├─ «الاسم:» و«الحوار» بين علامتي تنصيص
   │     └─ تقدير الجنس والدور من الاسم
   │
   ├─ اختيار الأصوات (voiceCatalog)
   │     ├─ أقرب لهجة عربية متاحة
   │     └─ مطابقة الجنس، ثم توزيع الأصوات على الشخصيات
   │
   ├─ محرك السرد (useSpeech)
   │     └─ Web Speech API: نطق، إيقاف مؤقت، انتقال بين المقاطع
   │
   └─ التصدير الاختياري (exportAudio)
         └─ Piper + onnxruntime داخل المتصفح → WAV
```

- **بلا خادم:** لا تُرسل القصة إلى أي جهة؛ كل المعالجة في الصفحة.
- **بلا مفاتيح:** لا يوجد `.env` ولا `GEMINI_API_KEY` ولا أي اتصال بخدمة ذكاء اصطناعي.
- **PWA:** خدمة العمل (Service Worker) تخزّن التطبيق وخطوطه، فيعمل دون إنترنت بعد أول تحميل.
- **تخزين محلي:** `localStorage` للنص والإعدادات، و`OPFS` لنموذج الصوت عند استخدام التصدير.

## 🔒 الخصوصية

- لا تتبّع، ولا تحليلات، ولا إعلانات.
- لا حساب ولا بريد إلكتروني.
- لا يُرسل النص إلى خادم؛ النطق يحدث على جهازك.
- عند أول تحميل تُطلب ملفات التطبيق والخطوط من GitHub Pages فقط، وعند التصدير تُنزَّل ملفات Piper من HuggingFace وjsDelivr مرة واحدة.

## ⚠️ حدود معروفة

- **جودة الصوت تعتمد على جهازك**، وليست أصواتًا مسجّلة بجودة استوديو.
- **اللهجة:** إذا لم يتوفر صوت للهجة المختارة، يُستخدم أقرب صوت عربي متاح مع إشعار بذلك.
- **التصدير** يحتاج متصفح Chromium حديثًا ومساحة تخزين كافية، ولا يشمل تعدد الشخصيات.
- **iOS** قد يقيّد النطق في الخلفية أو يوقف الجلسة عند إغلاق الشاشة، بحسب إعدادات النظام.
- الحد الأقصى لنص القصة **12000 حرف**، وللتصدير **8000 حرف**.

## 🗂️ بنية المشروع

```text
Multi-Voice-Storyteller-Arabic-/
├── .github/workflows/deploy.yml   # نشر تلقائي على GitHub Pages
├── public/
│   ├── favicon.svg
│   └── icons/                     # أيقونات PWA (192 / 512 / maskable / Apple)
├── scripts/
│   └── generate-icons.ps1         # توليد الأيقونات
├── src/
│   ├── components/                # المحرر، المعاينة، المشغل، الإعدادات، النوافذ
│   ├── hooks/
│   │   ├── useSpeech.ts           # محرك السرد والتحكم
│   │   ├── useVoices.ts           # قراءة أصوات النظام وتحديثها
│   │   ├── usePwaInstall.ts       # تثبيت التطبيق
│   │   └── useToast.ts
│   ├── lib/
│   │   ├── scriptParser.ts        # تحليل الأدوار والحوار
│   │   ├── voiceCatalog.ts        # مطابقة الأصوات بالأدوار واللهجات
│   │   ├── exportAudio.ts         # تصدير WAV عبر Piper
│   │   ├── playback.ts            # تقسيم النص وتوقيته
│   │   ├── storage.ts             # الحفظ المحلي
│   │   └── wav.ts                 # ترميز WAV ومعالجة الصوت
│   ├── test/                      # اختبارات Vitest
│   ├── App.tsx
│   ├── constants.ts               # الأدوار واللهجات والأنماط والأمثلة
│   ├── index.css                  # التصميم المتجاوب
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts                 # إعداد PWA والتخزين المؤقت
```

## 🤝 المساهمة

المساهمات مرحّب بها: إصلاح خلل، تحسين تحليل الأدوار، إضافة لهجة، أو تحسين الواجهة.

1. افتح Issue لوصف المشكلة أو الاقتراح.
2. أنشئ فرعًا، ثم أضف تغييرك مع اختبار عند الحاجة.
3. شغّل `npm test` و`npm run build` قبل فتح Pull Request.

## 👤 تطوير

**أحمد القندوسي · Ahmed El Kandoussi**

- GitHub: [@elkandoussi1](https://github.com/elkandoussi1)
- المشروع الأصلي: [Multi-Voice-Storyteller-Arabic-](https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-)

صُنع لخدمة المحتوى العربي 🇲🇦

</div>

---

<div dir="ltr">

## English quick start

An Arabic-first, multi-voice storytelling PWA that runs entirely in the browser — **no Gemini, no API keys, no server**.

### Features

- Parses `Name:` labels and `«quoted»` dialogue, then casts each character to a different system voice based on gender and dialect.
- Narrates instantly with the Web Speech API; stories, settings and cast are stored locally.
- Installs as a PWA on Android, iOS, Windows and macOS, and works offline after the first visit.
- Optional WAV export using a locally-run Piper voice (~63 MB one-time download, cached in the browser).

### Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # parser, voice catalog and WAV tests
npm run build    # production build in dist/
```

### Deploy

Push to `main`, then set **Settings → Pages → Source** to **GitHub Actions**. The included workflow builds the tests and the PWA, and publishes it to GitHub Pages.

### Privacy

No analytics, no accounts, no text sent to a server. Narration happens on-device. The optional export engine is downloaded once from HuggingFace/jsDelivr and then runs locally.

</div>
