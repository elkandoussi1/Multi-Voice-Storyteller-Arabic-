<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>
<div align="center">

  <h1>🎙️ الحكواتي العربي متعدد الأصوات · Multi-Voice Storyteller (Arabic)</h1>

  <p>
    <strong>منصة تفاعلية لتحويل النصوص العربية إلى سرد قصصي صوتي متعدد الشخصيات والأنماط بصيغة WAV</strong><br />
    <em>An AI-powered Arabic Text-to-Speech storytelling studio using Google Gemini API, React 19, and Web Audio API.</em>
  </p>

  <p>
    <kbd>⚛️ React 19 + TypeScript</kbd>
    &nbsp;
    <kbd>✨ Google Gemini GenAI SDK</kbd>
    &nbsp;
    <kbd>🎧 تصدير مباشر بصيغة WAV</kbd>
  </p>

</div>

<div dir="rtl">

## 🌟 نبذة عن المشروع

**الحكواتي العربي متعدد الأصوات (Multi-Voice Storyteller Arabic)** هو تطبيق ويب حديث يوظف قدرات الذكاء الاصطناعي التوليدي عبر مكتبة `@google/genai` وواجهات `Web Audio API` لتحويل النصوص والقصص العربية إلى مقاطع سردية صوتية احترافية. يتيح التطبيق للمستخدمين والمدونين والمعلمين اختيار شخصية الراوي، اللهجة العربية، والنمط الدرامي، مع معالجة صوتية فورية وتصدير الملف الصوتي بجودة عالية بصيغة `WAV` قابلة للتنزيل والاستخدام المباشر.

## ✨ المزايا والقدرات الصوتية

### 1. تعدد الشخصيات والأدوار الصوتية (`VOICE_ROLE_OPTIONS`)
يوفر التطبيق 6 أدوار تمثيلية مرتبطة بنماذج الصوت المتقدمة (`Fenrir` و`Puck` و`Kore`):

| الدور الصوتي | المعرف البرمجي | النموذج الصوتي | الاستخدام الأنسب |
| :--- | :--- | :--- | :--- |
| **رجل بصوت عميق** | `DeepMale` | `Fenrir` | السرد الروائي الفخم، الوثائقيات، والقصص التاريخية. |
| **رجل مسن (حكواتي)** | `ElderlyMan` | `Fenrir` | الحكايات التراثية، القصص الشعبية، والحكم. |
| **شاب** | `YoungMan` | `Puck` | الحوارات الشبابية، المغامرات، والقصص المعاصرة. |
| **شابة** | `YoungWoman` | `Kore` | السرد القصصي السلس، المحتوى التعليمي، والروايات. |
| **طفل** | `ChildBoy` | `Puck` | قصص الأطفال، الأناشيد، والحوارات التربوية. |
| **طفلة** | `ChildGirl` | `Kore` | الحكايات التعليمية، القصص المصورة، ومحتوى الطفولة المبكرة. |

### 2. الأنماط الدرامية والمعالجة الصوتية (`STYLE_OPTIONS`)
يتحكم محرك الصوت في سرعة الإلقاء (`rate`) وعمق النبرة (`pitch`) لمحاكاة الجو الدرامي للقصة:
- 📖 **حكواتي / رواية (`Storytelling`):** إلقاء طبيعي متوازن يركز على وضوح المخارج والتفاعل السردي.
- 🕵️ **غموض وتشويق (`Mystery`):** ضبط تلقائي لسرعة الإلقاء (`0.95`) وخفض النبرة (`-3.5`) لإضفاء طابع التشويق.
- 🕯️ **رعب وإثارة (`Horror`):** إبطاء مدروس للسرعة (`0.90`) وتعميق النبرة (`-5.0`) لخلق مؤثرات صوتية غامرة.

### 3. دعم اللهجات العربية (`ACCENT_OPTIONS`)
- 🇪🇬 **اللهجة المصرية (`Egyptian`)**
- 🇸🇦 **اللهجة السعودية (`Saudi`)**

## 🗂️ هيكلة المشروع المعمارية

```text
Multi-Voice-Storyteller-Arabic-/
├── components/
│   ├── AudioPlayer.tsx    # مشغل الصوت التفاعلي وزر تنزيل ملف WAV
│   ├── FormControl.tsx    # عناصر التحكم في النص، الشخصية، اللهجة، والنمط
│   └── Loader.tsx         # مؤشر التحميل أثناء توليد ومعالجة الصوت
├── services/
│   └── geminiService.ts   # خدمة الاتصال بواجهة Google Gemini API لتوليد الصوت
├── utils/
│   └── audioUtils.ts      # تحويل البيانات الصوتية (Base64/PCM) وبناء ترويسة ملف WAV
├── App.tsx                # المكون الرئيسي وإدارة حالة التطبيق
├── constants.ts           # إعدادات الأصوات، اللهجات، والأنماط الدرامية
├── types.ts               # تعريفات الأنواع والواجهات البرمجية (TypeScript Interfaces)
├── index.html             # صفحة البداية وتنسيقات الواجهة العربية (RTL)
├── package.json           # الحزم والاعتماديات (React 19, Vite 6, @google/genai)
└── tsconfig.json          # إعدادات مترجم TypeScript
```

## 🚀 طريقة التشغيل المحلي للمطورين

### المتطلبات الأساسية
- بيئة **Node.js** (الإصدار 18 أو أحدث).
- مفتاح واجهة برمجة التطبيقات **Google Gemini API Key**.

### خطوات التثبيت والتشغيل

1. استنسخ المستودع من [صفحة المشروع على GitHub](https://github.com/elkandoussi1/Multi-Voice-Storyteller-Arabic-) وانتقل إلى مجلده:
```bash
cd Multi-Voice-Storyteller-Arabic-
```

2. ثبّت الحزم البرمجية المطلوبة:
```bash
npm install
```

3. أنشئ ملف `.env.local` في المجلد الجذري للمشروع وأضف مفتاح Gemini الخاص بك:
```env
GEMINI_API_KEY=your_api_key_here
```

4. شغّل خادم التطوير المحلي عبر Vite:
```bash
npm run dev
```

## 🛠️ التقنيات والأدوات المستخدمة

</div>

<p align="center">
  <kbd>TypeScript ~5.8</kbd>
  <kbd>React 19.2</kbd>
  <kbd>Vite 6.2</kbd>
  <kbd>@google/genai SDK</kbd>
  <kbd>Web Audio API</kbd>
  <kbd>WAV PCM Encoder</kbd>
</p>

<div dir="rtl">

## 🤝 المساهمة والدعم

يأتي هذا المشروع ضمن سلسلة المبادرات المفتوحة لإثراء المحتوى العربي والتقنيات التعليمية. لدعم استمرار وتطوير هذه الأدوات المجانية، يمكنك زيارة [وثيقة استراتيجية ومجالات الدعم (SUPPORT.md)](https://github.com/elkandoussi1/elkandoussi1/blob/main/SUPPORT.md).

</div>

<div align="center">
  <p>
    <strong>تطوير: <a href="https://github.com/elkandoussi1">أحمد القندوسي · Ahmed El Kandoussi</a></strong><br />
    <em>صُنع بحب وإتقان لخدمة المجتمع والمعرفة 🌱 — فاس، المملكة المغربية 🇲🇦</em>
  </p>
</div>
# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1dw9U1_jVRw-aBAO6X3OrhQoQVTmG_K2M

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
