<div dir="rtl">

# 🎙️ استوديو الحكواتي

**استوديو تعليق صوتي عربي: الصق النص، وزّع الأصوات على المتحدثين، واضغط «ولّد» — تحصل على تسجيل طبيعي واحد جاهز للتنزيل.**

[**جرّب الاستوديو مباشرة ←**](https://elkandoussi1.github.io/Multi-Voice-Storyteller-Arabic-/)

> ليس نطقًا آليًا من نظامك. الاستوديو يستخدم أصواتًا عصبية (Neural) حقيقية: أكثر من ٣٠٠ صوت، ٧٠+ لغة، و١٦ لهجة عربية — من الفصحى إلى الخليجية والمغربية والعراقية.

</div>

<div align="center">

`React 19` · `TypeScript` · `Vite 7` · `Edge Neural` · `Azure Speech` · `ElevenLabs` · `Piper` · `PWA` · `RTL`

</div>

<div dir="rtl">

## ✨ لماذا هذا الاستوديو؟

| الميزة | التفصيل |
| :--- | :--- |
| **أصوات طبيعية** | أصوات عصبية مدرَّبة على كلام بشري، لا Web Speech API ولا أصوات النظام الآلية. |
| **كل اللغات واللهجات** | ١٦ لهجة عربية + الإنجليزية والفرنسية والتركية والفارسية والأردية والصينية… وأكثر من ٧٠ لغة. |
| **توزيع تلقائي على المتحدثين** | يقرأ `الاسم: النص` والحوار بين `«…»`، ويعطي كل شخصية صوتًا مستقلًا. |
| **مونتاج تلقائي** | يضبط الوقفات بين المتحدثين وداخل النص، ثم يخرج ملفًا واحدًا متواصلًا. |
| **تصدير احترافي** | WAV عالي الجودة + SRT + VTT + نسخة نصية، كلها من التوقيتات نفسها. |
| **أداء متحكَّم فيه** | ثمانية أساليب أداء (حكواتي، درامي، تشويق، همس…)، سرعة ونبرة لكل متحدث. |
| **خصوصية** | المفاتيح والنص يبقيان في متصفحك؛ لا حساب ولا تتبّع ولا خادم لنا. |
| **يعمل كتطبيق** | PWA يُثبَّت على أندرويد وآيفون وويندوز وماك، بواجهة عربية RTL. |

## 🚀 البدء في دقيقتين

### ١. افتح الاستوديو

[**الرابط المباشر**](https://elkandoussi1.github.io/Multi-Voice-Storyteller-Arabic-/) — لا يحتاج تثبيتًا.

### ٢. اربط الأصوات المجانية (مرة واحدة)

أصوات Edge العصبية ترفض الاتصال المباشر من المتصفحات غير Edge، لذلك ننشر «Relay» صغيرًا على Cloudflare مجانًا:

1. أنشئ حسابًا على [Cloudflare](https://dash.cloudflare.com/sign-up) (بلا بطاقة بنكية).
2. **Workers & Pages ← Create ← Worker**، وسمّه `voiceover-relay`.
3. **Deploy ← Edit code**، ثم الصق كامل محتوى [`relay/worker.js`](./relay/worker.js) واضغط **Deploy**.
4. انسخ الرابط `https://voiceover-relay.<حسابك>.workers.dev`.
5. في الاستوديو: **الإعدادات ← أصوات Neural المجانية ← الصق الرابط ← تحقّق واربط**.

الدليل الكامل مع الأوامر في [`relay/README.md`](./relay/README.md). بعد الربط تظهر كل الأصوات مباشرة، ويمكنك سماع نموذج قصير من كل صوت قبل اختياره.

> تفضّل عدم نشر Relay؟ استخدم **Azure Speech** بمفتاحك (نفس الأصوات عبر الواجهة الرسمية، بحصة مجانية شهرية)، أو **ElevenLabs** لأعلى واقعية، أو **المحرك المحلي** دون إنترنت وبجودة أقل.

### ٣. اكتب وولّد

```text
الراوي: في قديم الزمان، كان هناك حطّابٌ طيّب يعيش عند أطراف الغابة.

الحطاب: لا تخافي أيتها الصغيرة، سأدفئك حتى تتعافى.

النجمة: لكنني لا أستطيع العودة إلى السماء وحدي.
```

اضغط **«ولّد التعليق الصوتي»** (أو `Ctrl + Enter`). سترى التقدّم مقطعًا بمقطع، ثم مشغّلًا واحدًا وملفات التنزيل.

## 📚 مصادر الأصوات الأربعة

| المصدر | الجودة | الإعداد | ملاحظات |
| :--- | :--- | :--- | :--- |
| **Edge Neural** ⭐ | عالية جدًا | Relay مجاني مرة واحدة | ٣٠٠+ صوت، ١٦ لهجة عربية، بلا مفتاح ولا اشتراك. |
| **Azure Speech** | عالية جدًا | مفتاح + منطقة | نفس أصوات Edge رسميًا، وحصة F0 نحو ٥٠٠ ألف حرف شهريًا. |
| **ElevenLabs** | الأعلى واقعية | مفتاح شخصي | أفضل أداء عاطفي واستنساخ صوتي، بحصة محدودة. |
| **محرك محلي (Piper)** | متوسطة | لا شيء | يعمل دون إنترنت بعد أول تنزيل (~٦٣ ميجابايت)، صوت عربي واحد. |

الاستوديو يجلب قائمة الأصوات الحيّة من كل مصدر مرتبط، ويعرض قائمة Edge المنسّقة قبل الربط حتى تستطيع التصفّح والاستماع للتجربة.

## 🎛️ كيف يعمل؟

```text
نصك
 │
 ├─ محلّل النص       → مقاطع + متحدثون + تقدير الجنس والدور
 │
 ├─ طاقم الأصوات     → صوت لكل متحدث (تلقائي أو يدوي) + أسلوب أداء
 │
 ├─ طبقة المزوّدات    → Edge / Azure / ElevenLabs / Piper
 │     ├─ تقسيم النص إلى مقاطع قصيرة
 │     ├─ SSML: prosody + mstts:express-as عند دعم الصوت
 │     └─ إعادة محاولة تلقائية عند فشل الشبكة
 │
 └─ المونتاج          → OfflineAudioContext: دمج، فواصل، تطبيع، WAV 24kHz
       └─ SRT / VTT / TXT من التوقيتات نفسها
```

- **أسلوب الأداء** يُطبَّق كمعاملات سرعة ونبرة، ويُضاف كـ `mstts:express-as` فقط إذا كان الصوت يعلن دعم ذلك الأسلوب — كي لا يُرفض الطلب.
- **الأصوات تُعرَّف بالمزوّد** (`edge:ar-EG-SalmaNeural` مقابل `azure:ar-EG-SalmaNeural`)، لأن المعرّفات القصيرة تتشابه بين المصادر.
- **الوقفات** قابلة للضبط: بين المتحدثين (٠–١٥٠٠ مللي) وداخل النص (٠–٦٠٠ مللي).
- **التطبيع** يرفع أعلى قمة إلى ‎-0.45 dB‎ تقريبًا، مع تلاشٍ قصير في بداية ونهاية كل مقطع لمنع الطقطقة.

## 🎧 التصدير

| الصيغة | الاستخدام |
| :--- | :--- |
| **WAV** | ٢٤ كيلوهرتز، أحادي، ١٦ بت، مطبَّع — جاهز للمونتاج أو الرفع. |
| **SRT** | ترجمة زمنية لأي مشغّل فيديو أو يوتيوب. |
| **VTT** | ترجمة ويب للصفحات والمشغلات. |
| **TXT** | النص الكامل مع أسماء المتحدثين، بلا توقيتات. |

## 📲 تثبيت التطبيق

| الجهاز | الطريقة |
| :--- | :--- |
| **Android / Chrome** | زر «ثبّت التطبيق» في الأعلى، أو قائمة المتصفح ← تثبيت التطبيق. |
| **iPhone / iPad / Safari** | زر المشاركة ← «إضافة إلى الشاشة الرئيسية». |
| **Windows / macOS** | أيقونة التثبيت في شريط العنوان، أو زر «ثبّت التطبيق». |

## 🛠️ التشغيل محليًا

**المتطلبات:** Node.js 20.19+ أو 22.12+.

```bash
git clone https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-.git
cd Multi-Voice-Storyteller-Arabic-

npm install
npm run dev       # http://localhost:5173
```

لتشغيل Relay محليًا (اختياري، يحتاج حساب Cloudflare):

```bash
cd relay
npx wrangler dev   # ثم استخدم http://localhost:8787 في الإعدادات
```

### أوامر مفيدة

| الأمر | الوظيفة |
| :--- | :--- |
| `npm run dev` | خادم التطوير مع التحديث الفوري. |
| `npm run build` | فحص TypeScript وبناء نسخة الإنتاج في `dist/`. |
| `npm run preview` | معاينة نسخة الإنتاج محليًا. |
| `npm test` | اختبارات المحلّل والصوت والأصوات وSSML وملفات الترجمة. |
| `npm run typecheck` | فحص الأنواع فقط. |

## 🌐 النشر على GitHub Pages

المستودع يتضمن سير عمل جاهزًا في `.github/workflows/deploy.yml`:

1. ادفع التغييرات إلى `main`.
2. من المستودع: **Settings ← Pages ← Build and deployment ← Source: GitHub Actions**.
3. انتظر سير العمل «Deploy to GitHub Pages»، ثم افتح:
   `https://elkandoussi1.github.io/Multi-Voice-Storyteller-Arabic-/`

المسارات نسبية (`base: './'`)، لذا يعمل الموقع من رابط المشروع أو نطاق مخصص دون تعديل.

## 🔒 الخصوصية

- لا تتبّع، ولا تحليلات، ولا إعلانات، ولا حساب.
- **النص** يُرسل فقط إلى مصدر الصوت الذي اخترته (Edge عبر Relay الذي نشرته أنت، أو Azure/ElevenLabs مباشرة)، أو يبقى في جهازك مع المحرك المحلي.
- **المفاتيح** تُحفظ في `localStorage` هذا المتصفح فقط، ولا تمرّ عبر أي خادم لنا.
- **Relay** لا يخزّن النص ولا الصوت، ولا يكتب سجلات.
- التطبيق نفسه يُحمَّل من GitHub Pages فقط، ويُخزَّن للعمل دون إنترنت.

## ⚠️ حدود معروفة

- **أصوات Edge تحتاج Relay.** بدونه تعمل قائمة الأصوات للاستعراض فقط، أو استخدم Azure/ElevenLabs/المحرك المحلي.
- **الحصص:** Edge عبر Relay للاستخدام الشخصي؛ Azure له حصة شهرية؛ ElevenLabs خطته المجانية محدودة. للنشر التجاري راجع شروط كل مزوّد.
- **المحرك المحلي** يغطي صوتًا عربيًا واحدًا وجودته أقل بوضوح من الأصوات العصبية.
- **حد النص** ٣٠٬٠٠٠ حرف للمشروع، وكل طلب صوتي حتى ٤٠٠٠ حرف (الاستوديو يقسّم تلقائيًا).
- **iOS** قد يوقف التشغيل عند إغلاق الشاشة بحسب إعدادات النظام.
- **الـ Relay جُرِّب على خدمة Microsoft فعليًا** (مصري، سعودي، إنجليزي، ونمط عاطفي) ويُرجِع MP3 صحيحًا. الخدمة تحدّث بصمتها من حين لآخر؛ إن توقّف العامل برسالة `403`، أعد نشر أحدث نسخة من `worker.js` فهي تحمل البصمة الحالية.

## 🗂️ بنية المشروع

```text
Multi-Voice-Storyteller-Arabic-/
├── .github/workflows/deploy.yml   # نشر تلقائي على GitHub Pages
├── relay/
│   ├── worker.js                  # Cloudflare Worker: /voices و /tts و /health
│   ├── wrangler.toml
│   └── README.md                  # دليل النشر
├── public/                        # الأيقونات وfavicon
├── src/
│   ├── components/
│   │   ├── studio/                # المحرر، المكتبة، الطاقم، الأداء، المشغّل، الإعدادات
│   │   ├── Header.tsx
│   │   └── …                      # النوافذ المشتركة والتثبيت والإشعارات
│   ├── studio/
│   │   ├── providers/             # edge.ts · azure.ts · elevenlabs.ts · local.ts · ssml.ts
│   │   ├── voices.ts              # كتالوج Edge والتصفية والتجميع والاختيار
│   │   ├── synth.ts               # خط التوليد: تقسيم، أداء، إعادة محاولة
│   │   ├── audio.ts               # المونتاج والتطبيع وWAV
│   │   ├── srt.ts                 # SRT / VTT / TXT / JSON
│   │   ├── credentials.ts         # المفاتيح والتحقق من الجاهزية
│   │   ├── projects.ts            # حفظ المشروع محليًا
│   │   ├── presets.ts             # أساليب الأداء
│   │   ├── useStudio.ts           # المنسّق العام
│   │   ├── useVoiceLibrary.ts     # جلب الأصوات الحيّة
│   │   └── usePlayer.ts
│   ├── lib/
│   │   ├── scriptParser.ts        # تحليل المتحدثين والحوار
│   │   ├── wav.ts                 # ترميز WAV وتطبيع العينات
│   │   └── download.ts
│   ├── test/                      # اختبارات Vitest
│   ├── App.tsx
│   ├── constants.ts
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts                 # إعداد PWA والتخزين المؤقت
```

## 🤝 المساهمة

المساهمات مرحّب بها: إصلاح خلل، لهجة جديدة، تحسين الأداء، أو إضافة مزوّد صوتي.

1. افتح Issue لوصف المشكلة أو الاقتراح.
2. أنشئ فرعًا، وأضف تغييرك مع اختبار عند الحاجة.
3. شغّل `npm test` و`npm run build` قبل فتح Pull Request.

## 👤 تطوير

**أحمد القندوسي · Ahmed El Kandoussi**

- GitHub: [@elkandoussi1](https://github.com/elkandoussi1)
- المشروع: [Multi-Voice-Storyteller-Arabic-](https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-)

صُنع لخدمة المحتوى العربي 🇲🇦

</div>

---

<div dir="ltr">

## English quick start

An Arabic-first voiceover studio that runs in the browser and produces natural neural narration in 70+ languages and 16 Arabic dialects.

### What you get

- **Four voice sources:** Edge Neural through a free Cloudflare Worker relay (default), Azure Speech with your key, ElevenLabs with your key, and a local Piper fallback.
- **Multi-speaker casting:** parses `Name:` labels and `«quoted»` dialogue, assigns a voice per speaker, and lets you override any of them.
- **Delivery control:** eight performance presets, plus rate and pitch per speaker and pause lengths between segments.
- **Exports:** a single normalised 24 kHz WAV, plus SRT, VTT and TXT cue sheets built from the same timings.
- **Installable PWA** with Arabic RTL UI. Keys and text stay in your browser; no account and no analytics.

### Connect the free neural voices

Edge's neural endpoint rejects browser origins it does not recognise, and browsers cannot set that header. Deploy the small worker in [`relay/`](./relay/) once:

1. Create a free Cloudflare account.
2. **Workers & Pages → Create → Worker**, paste `relay/worker.js`, deploy.
3. Open the studio → **Settings → Free neural voices**, paste the worker URL, verify.

Prefer not to deploy anything? Use Azure Speech or ElevenLabs with your own key, or the offline local engine.

### Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # parser, SSML, cue sheets, voice catalogue and WAV tests
npm run build    # production build in dist/
```

### Deploy

Push to `main`, then set **Settings → Pages → Source** to **GitHub Actions**. The included workflow builds and publishes the PWA to GitHub Pages.

</div>
