const SAMPLES: Record<string, string> = {
  ar: 'مرحبًا بك. هذا نموذجٌ لصوتي، وهكذا سيبدو التعليق على نصّك.',
  en: 'Hello there. This is a preview of my voice, and how your script will sound.',
  fr: 'Bonjour. Voici un aperçu de ma voix et de la façon dont votre texte sonnera.',
  de: 'Hallo. Das ist eine Hörprobe meiner Stimme und so wird Ihr Text klingen.',
  es: 'Hola. Esta es una muestra de mi voz y así sonará tu texto.',
  it: 'Ciao. Questa è un’anteprima della mia voce e di come suonerà il tuo testo.',
  pt: 'Olá. Esta é uma amostra da minha voz e de como o seu texto vai soar.',
  ru: 'Здравствуйте. Это образец моего голоса и того, как будет звучать ваш текст.',
  tr: 'Merhaba. Bu, sesimin bir örneği ve metniniz böyle kulağa gelecek.',
  fa: 'سلام. این نمونه‌ای از صدای من است و متن شما این‌گونه شنیده می‌شود.',
  ur: 'سلام۔ یہ میری آواز کا نمونہ ہے اور آپ کا متن ایسا سنائی دے گا۔',
  hi: 'नमस्ते। यह मेरी आवाज़ का नमूना है और आपका पाठ ऐसा सुनाई देगा।',
  id: 'Halo. Ini contoh suara saya dan beginilah teks Anda akan terdengar.',
  ms: 'Helo. Ini contoh suara saya dan beginilah teks anda akan kedengaran.',
  th: 'สวัสดี นี่คือตัวอย่างเสียงของฉัน และข้อความของคุณจะมีเสียงแบบนี้',
  vi: 'Xin chào. Đây là bản thử giọng của tôi và văn bản của bạn sẽ nghe như thế này.',
  ja: 'こんにちは。これが私の声のサンプルです。あなたの文章はこのように聞こえます。',
  ko: '안녕하세요. 제 목소리 샘플이며, 당신의 글이 이렇게 들릴 것입니다.',
  zh: '你好。这是我的声音样本，你的文本将会这样读出来。',
  nl: 'Hallo. Dit is een voorbeeld van mijn stem en zo klinkt jouw tekst.',
  pl: 'Dzień dobry. To próbka mojego głosu i tak zabrzmi twój tekst.',
  sv: 'Hej. Det här är ett prov på min röst och så här kommer din text att låta.',
  el: 'Γεια σας. Αυτό είναι ένα δείγμα της φωνής μου και έτσι θα ακούγεται το κείμενό σας.',
  he: 'שלום. זו דוגמה לקול שלי וככה הטקסט שלך יישמע.',
  uk: 'Вітаю. Це зразок мого голосу, і так звучатиме ваш текст.',
  sw: 'Habari. Hii ni sampuli ya sauti yangu na maandishi yako yatasikika hivi.',
};

/** A short line in the voice's own language, so previews sound natural. */
export function sampleTextFor(locale: string): string {
  const base = locale.split('-')[0].toLowerCase();
  return SAMPLES[base] ?? SAMPLES.en;
}

/** True when the script reads as Arabic, used to pick a matching default voice. */
export function textLooksArabic(text: string): boolean {
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (letters.length === 0) return true;
  const arabic = text.replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/gu, '');
  return arabic.length / letters.length > 0.35;
}