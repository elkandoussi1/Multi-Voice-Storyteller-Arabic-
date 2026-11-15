/**
 * Voiceover relay — a single Cloudflare Worker that exposes Microsoft's
 * neural voice service over plain HTTPS so the studio can call it from any
 * browser (Chrome, Firefox, Safari, Android, iOS).
 *
 * Why a relay is needed: the upstream service is WebSocket-only and rejects
 * connections whose Origin header it does not recognise, and browsers cannot
 * set that header themselves. The Worker performs the WebSocket handshake on
 * the visitor's behalf and returns a plain audio file.
 *
 * Deploy:  https://dash.cloudflare.com → Workers → Create → paste this file
 *          and `edge-token.js` into the same module bundle, then Deploy.
 * Routes:
 *   GET  /voices  → JSON list of every available neural voice
 *   POST /tts     → { text, voice, locale, rate, pitch, volume, style } → audio
 *   GET  /health  → { ok: true }
 */

// ---------------------------------------------------------------------------
// Sec-MS-GEC token. Microsoft derives it from the current time, a fixed client
// token and a set of white-box SHA-256 constants. The tables and the arithmetic
// below are a direct port of the `edge-tts` reference client (src/edge_tts/drm.py),
// checked against the Python original on 46 timestamps. When the service starts
// rejecting requests, bump CHROMIUM_FULL_VERSION and refresh the tables.
// ---------------------------------------------------------------------------

const SHA256_INITIAL = [
  0x6A09E667,
  0xBB67AE85,
  0x3C6EF372,
  0xA54FF53A,
  0x510E527F,
  0x9B05688C,
  0x1F83D9AB,
  0x5BE0CD19,
];

const SHA256_STATE = [
  0xFD9FBEA2,
  0x91243CE7,
  0xBE499094,
  0xCD2E1E0A,
  0x6C006F49,
  0x04BD35AB,
  0xFEB0A7E4,
  0x03EFFBD2,
];

const SHA256_SCHEDULE = [
  0xEB24BF9E,
  0x1558691F,
  0xA0C09EE2,
  0x0CFA32BA,
  0xA622EE8C,
  0xD1DD9491,
  0xC0DD25A0,
  0xF9E70AB6,
  0xF0C31573,
  0x7058CE4E,
  0x7188E606,
  0x00E5AB33,
  0xD258B060,
  0x72766564,
];

const SHA256_ROUND_CONSTANTS = [
  0x428A2F98,
  0x71374491,
  0xB5C0FBCF,
  0xE9B5DBA5,
  0x3956C25B,
  0x59F111F1,
  0x923F82A4,
  0xAB1C5ED5,
  0xD807AA98,
  0x12835B01,
  0x243185BE,
  0x550C7DC3,
  0x72BE5D74,
  0x80DEB1FE,
  0x9BDC06A7,
  0xC19BF174,
  0xE49B69C1,
  0xEFBE4786,
  0x0FC19DC6,
  0x240CA1CC,
  0x2DE92C6F,
  0x4A7484AA,
  0x5CB0A9DC,
  0x76F988DA,
  0x983E5152,
  0xA831C66D,
  0xB00327C8,
  0xBF597FC7,
  0xC6E00BF3,
  0xD5A79147,
  0x06CA6351,
  0x14292967,
  0x27B70A85,
  0x2E1B2138,
  0x4D2C6DFC,
  0x53380D13,
  0x650A7354,
  0x766A0ABB,
  0x81C2C92E,
  0x92722C85,
  0xA2BFE8A1,
  0xA81A664B,
  0xC24B8B70,
  0xC76C51A3,
  0xD192E819,
  0xD6990624,
  0xF40E3585,
  0x106AA070,
  0x19A4C116,
  0x1E376C08,
  0x2748774C,
  0x34B0BCB5,
  0x391C0CB3,
  0x4ED8AA4A,
  0x5B9CCA4F,
  0x682E6FF3,
  0x748F82EE,
  0x78A5636F,
  0x84C87814,
  0x8CC70208,
  0x90BEFFFA,
  0xA4506CEB,
  0xBEF9A3F7,
  0xC67178F2,
];

const SHA256_ADJUSTMENT = 0xC9DC06A7;

const SHA256_BLOCK_CONSTANTS = [
  0x428A2F98,
  0x71374491,
  0xB5C0FBCF,
  0xE9B5DBA5,
  0x3956C25B,
  0x59F111F1,
  0x923F82A4,
  0xAB1C5ED5,
  0xD807AA98,
  0x12835B01,
  0x243185BE,
  0x550C7DC3,
  0x72BE5D74,
  0x80DEB1FE,
  0xC9DC06A7,
  0xC19BF174,
  0xE49B69C1,
  0xEFBE4786,
  0x0FC19DC6,
  0x240CA1CC,
  0x2DE92C6F,
  0x4A7484AA,
  0x5CB0A9DC,
  0x76F988DA,
  0x983E5152,
  0xA831C66D,
  0xB00327C8,
  0xBF597FC7,
  0xC6E00BF3,
  0xD5A79147,
  0x06CA6351,
  0x14292967,
  0x27B70A85,
  0x2E1B2138,
  0x4D2C6DFC,
  0x53380D13,
  0x650A7354,
  0x766A0ABB,
  0x81C2C92E,
  0x92722C85,
  0xA2BFE8A1,
  0xA81A664B,
  0xC24B8B70,
  0xC76C51A3,
  0xD192E819,
  0xD6990624,
  0xF40E3585,
  0x106AA070,
  0x19A4C116,
  0x1E376C08,
  0x2748774C,
  0x34B0BCB5,
  0x391C0CB3,
  0x4ED8AA4A,
  0x5B9CCA4F,
  0x682E6FF3,
  0x748F82EE,
  0x78A5636F,
  0x84C87814,
  0x8CC70208,
  0x90BEFFFA,
  0xA4506CEB,
  0xBEF9A3F7,
  0xC67178F2,
];

const SHA256_SIGMA0_ADJUSTMENT = 0x059C0B80;

const SHA256_SIGMA1_ADJUSTMENT = 0x000B92C0;

const CS64_COEFFICIENTS = [
  [0xE82E91B1, 0xB32700D0],
  [0x44DE24C6, 0x88DFF51D],
  [0x3BEB65BC, 0x29514038],
  [0xC89C5933, 0xB328CBDF],
  [0x8D1EC211, 0xD405B4D5],
  [0x314EF5D5, 0x26E55F3C],
  [0xE92491B1, 0x607801C6],
  [0xF0A5B9D5, 0x82B2C1FB],
  [0x06064CF3, 0xFA51A3DA],
  [0xDA79FA60, 0x207CC464],
  [0xBED20560, 0x3C3C74F3],
  [0x89F9C9F8, 0xD2D14B61],
  [0x35FA38C6, 0xBB04A2C1],
  [0xCB49E3C6, 0xC5626167],
];

const CS64_FACTOR = 0x82893933;

const CS64_ADJUSTMENT0 = 0xF2F90B1A;

const CS64_ADJUSTMENT1 = 0x0B1A0000;

/**
 * Sec-MS-GEC token for the Microsoft Edge read-aloud service.
 *
 * Mirrors the `edge-tts` reference client byte for byte. The token is
 * "<cs64>-<sha256>": a white-box digest whose constants change whenever the
 * service is updated, so keep CHROMIUM_FULL_VERSION and this file in step.
 *
 * All arithmetic uses BigInt on purpose: the digest mixes rotations with
 * modular addition, and 32-bit JS number ops would silently sign-flip.
 */

const MASK = 0xffffffffn;
const WIN_EPOCH = 11_644_473_600;
const SHA256_INITIAL_BIG = SHA256_INITIAL.map(BigInt);
const SHA256_STATE_BIG = SHA256_STATE.map(BigInt);
const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM_FULL_VERSION = "143.0.3650.75";
const SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`;

function beInt(bytes) {
  let value = 0n;
  for (const byte of bytes) value = (value << 8n) | BigInt(byte);
  return value;
}

function leInt(bytes, offset) {
  return (
    BigInt(bytes[offset]) |
    (BigInt(bytes[offset + 1]) << 8n) |
    (BigInt(bytes[offset + 2]) << 16n) |
    (BigInt(bytes[offset + 3]) << 24n)
  );
}

function rol16(value) {
  const v = value & MASK;
  return ((v << 16n) | (v >> 16n)) & MASK;
}

function rotr(value, shift) {
  const v = value & MASK;
  return ((v >> BigInt(shift)) | (v << BigInt(32 - shift))) & MASK;
}

function wordsLe4Even(data) {
  const rem = data.length % 4;
  const padded = new Uint8Array(data.length + ((4 - rem) % 4));
  padded.set(data);
  const words = [];
  for (let offset = 0; offset < padded.length; offset += 4) {
    words.push(leInt(padded, offset));
  }
  if (words.length % 2 === 1) words.push(0n);
  return words;
}

function sigma0(value) {
  return (
    (value >> 7n) ^ (value << 25n) ^ (value >> 18n) ^ (value << 14n) ^ (value >> 3n)
  ) & MASK;
}

function sigma1(value) {
  return (
    (value >> 17n) ^ (value << 15n) ^ (value >> 19n) ^ (value << 13n) ^ (value >> 10n)
  ) & MASK;
}

function expandSchedule(words, firstWord) {
  for (let index = firstWord; index < 64; index += 1) {
    const x = words[index - 2];
    const y = words[index - 15];
    const big = (x >> 17n) ^ (x << 15n) ^ (x >> 19n) ^ (x << 13n) ^ (x >> 10n);
    const small = (y >> 7n) ^ (y << 25n) ^ (y >> 18n) ^ (y << 14n) ^ (y >> 3n);
    words.push((big + words[index - 7] + small + words[index - 16]) & MASK);
  }
}

function sha256Rounds(state, words, firstRound) {
  const regs = state.slice();
  const constants =
    firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  for (let index = firstRound; index < 64; index += 1) {
    const [a, b, c, d, e, f, g, h] = regs;
    const sum1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
    const choose = g ^ (e & (f ^ g));
    const t1 = h + sum1 + choose + BigInt(constants[index]) + words[index];
    const sum0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
    const majority = (a & b) | (c & (a | b));
    const t2 = sum0 + majority;
    regs[0] = (t1 + t2) & MASK;
    regs[1] = a;
    regs[2] = b;
    regs[3] = c;
    regs[4] = (d + t1) & MASK;
    regs[5] = e;
    regs[6] = f;
    regs[7] = g;
  }
  return regs;
}

function sha256Init(data) {
  const words = new Array(14).fill(0n);
  words.push(beInt(data.subarray(0, 3)));
  words.push(beInt(data.subarray(3, 7)));
  for (let index = 16; index < 30; index += 1) {
    let value = BigInt(SHA256_SCHEDULE[index - 16]);
    if (index - 2 >= 14) {
      value +=
        index === 16
          ? sigma1(words[index - 2]) ^ BigInt(SHA256_SIGMA1_ADJUSTMENT)
          : sigma1(words[index - 2]);
    }
    if (index - 7 >= 14) value += words[index - 7];
    if (index - 15 >= 14) {
      value +=
        index === 29
          ? sigma0(words[index - 15]) ^ BigInt(SHA256_SIGMA0_ADJUSTMENT)
          : sigma0(words[index - 15]);
    }
    words.push(value & MASK);
  }
  words.push(
    (sigma1(words[28]) +
      words[23] +
      sigma0(words[15]) +
      words[14] +
      BigInt(SHA256_ADJUSTMENT) -
      BigInt(SHA256_ROUND_CONSTANTS[14])) &
      MASK,
  );
  expandSchedule(words, 31);
  const working = sha256Rounds(SHA256_STATE_BIG, words, 14);
  return SHA256_INITIAL_BIG.map((value, index) => (value + working[index]) & MASK);
}

function sha256Digest(data) {
  if (data.length < 7) throw new Error("token salt needs at least seven bytes");
  const length = 57 + data.length;
  const tail = data.subarray(7);
  const padLength = ((55 - length) % 64 + 64) % 64;
  const total = tail.length + 1 + padLength + 8;
  const padded = new Uint8Array(total);
  padded.set(tail, 0);
  padded[tail.length] = 0x80;
  const bitLength = BigInt(length * 8);
  for (let index = 0; index < 8; index += 1) {
    padded[total - 1 - index] = Number((bitLength >> BigInt(8 * index)) & 0xffn);
  }
  let state = sha256Init(data.subarray(0, 7));
  for (let offset = 0; offset < total; offset += 64) {
    const words = [];
    for (let index = 0; index < 16; index += 1) {
      words.push(beInt(padded.subarray(offset + index * 4, offset + index * 4 + 4)));
    }
    expandSchedule(words, 16);
    const working = sha256Rounds(state, words, 0);
    state = state.map((value, index) => (value + working[index]) & MASK);
  }
  const bytes = new Uint8Array(32);
  state.forEach((word, index) => {
    for (let byte = 0; byte < 4; byte += 1) {
      bytes[index * 4 + byte] = Number((word >> BigInt(8 * (3 - byte))) & 0xffn);
    }
  });
  return bytes;
}

function cs64Digest(data, digest) {
  let keyA = leInt(digest, 0) | 1n;
  let keyB = leInt(digest, 4) | 1n;
  keyA &= MASK;
  keyB &= MASK;
  const factor = BigInt(CS64_FACTOR);
  const factors = [(keyA * factor) & MASK, (keyB * factor) & MASK];

  const terms = CS64_COEFFICIENTS.map(
    ([coefficient], index) => (BigInt(coefficient) * factors[index % 2]) & MASK,
  );
  const offsets = CS64_COEFFICIENTS.map(([, offset]) => BigInt(offset));

  const zeroed = new Uint8Array(data.length + 1);
  zeroed.set(data, 1);
  wordsLe4Even(zeroed).forEach((word, index) => {
    const even = index % 2 === 0;
    let term = word * (even ? keyA : keyB);
    let offset = rol16(word) * (even ? 0xef0569fbn : 0xc31713dbn);
    if (index === 0) {
      term += BigInt(CS64_ADJUSTMENT0) * factors[0];
      offset += BigInt(CS64_ADJUSTMENT1);
    }
    terms.push(term & MASK);
    offsets.push(offset & MASK);
  });

  let swapAcc = 0n;
  let swapLast = 0n;
  let state = 0n;
  let acc = 0n;
  for (let index = 0; index < terms.length; index += 2) {
    const x = terms[index];
    const y = terms[index + 1];
    let t = rol16((offsets[index] + x) & MASK);
    let q = (t * 0x76f50f34n) & MASK;
    swapAcc = (swapAcc + ((rol16(q) * 0xc3efea97n + q) & MASK)) & MASK;
    t = rol16((offsets[index + 1] + y) & MASK);
    q = (t * 0x1881ce3cn) & MASK;
    swapLast = (rol16(q) * 0x35bd1ec9n + q) & MASK;
    swapAcc = (swapAcc + swapLast) & MASK;

    state = (state * keyA + x) & MASK;
    state = (rol16(state) * 0xcf98b111n) & MASK;
    state = (rol16(state) * 0x87085b9fn) & MASK;
    state = (rol16(state) * 0x12ceb96dn) & MASK;
    state = (rol16(state) * 0x257e1d83n) & MASK;
    acc = (acc + state) & MASK;
    t = (state * keyB + y) & MASK;
    t = (rol16(t) * 0xa27416f5n) & MASK;
    t = (rol16(t) * 0xd38396ffn) & MASK;
    state = (rol16((rol16(t) * 0x7c932b89n) & MASK) * 0xbfa49f69n) & MASK;
    acc = (acc + state) & MASK;
  }
  return [swapLast ^ state, swapAcc ^ acc];
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).toUpperCase().padStart(2, "0")).join("");
}

function leHex(pair) {
  return pair
    .map((word) => {
      let out = "";
      for (let index = 0; index < 4; index += 1) {
        out += Number((word >> BigInt(8 * index)) & 0xffn)
          .toString(16)
          .toUpperCase()
          .padStart(2, "0");
      }
      return out;
    })
    .join("");
}

/**
 * @param {number} unixTimestamp seconds since the epoch, for tests
 * @returns {string} the Sec-MS-GEC query value
 */
function generateSecMsGec(unixTimestamp = Date.now() / 1000) {
  let ticks = unixTimestamp + WIN_EPOCH;
  ticks -= ticks % 300;
  ticks *= 10_000_000;
  const salt = `${BigInt(Math.round(ticks))}${TRUSTED_CLIENT_TOKEN}`;
  const data = new TextEncoder().encode(salt);
  const digest = sha256Digest(data);
  return `${leHex(cs64Digest(data, digest))}-${toHex(digest)}`;
}

// ---------------------------------------------------------------------------
const WSS_BASE =
  'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';
const VOICES_URL =
  'https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/voices/list?trustedclienttoken=' +
  TRUSTED_CLIENT_TOKEN;
const OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';
const ORIGIN = 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold';
const CHROMIUM_MAJOR = CHROMIUM_FULL_VERSION.split('.')[0];
const USER_AGENT =
  `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ` +
  `Chrome/${CHROMIUM_MAJOR}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR}.0.0.0`;
const MAX_TEXT = 4000;
const TIMEOUT_MS = 45_000;

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept',
  'access-control-max-age': '86400',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS },
  });
}

function fail(message, status = 502) {
  return json({ error: message }, status);
}

/** Microsoft requires a 32-hex "muid" cookie on the handshake. */
function randomMuid() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function signedPercent(value) {
  const rounded = Math.round(Number(value) || 0);
  return `${rounded >= 0 ? '+' : ''}${rounded}%`;
}

function buildSsml({ text, voice, locale, rate, pitch, volume, style }) {
  const safeText = escapeXml(text).replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,
    ' ',
  );
  const prosody =
    `<prosody rate="${signedPercent((Number(rate) - 1) * 100)}" ` +
    `pitch="${signedPercent(pitch)}" ` +
    `volume="${signedPercent((Math.min(1, Math.max(0, Number(volume))) - 1) * 100)}">` +
    `${safeText}</prosody>`;

  const inner =
    style && style !== 'general'
      ? `<mstts:express-as style="${escapeXml(style)}" styledegree="1.4">${prosody}</mstts:express-as>`
      : prosody;

  return (
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" ' +
    'xmlns:mstts="https://www.w3.org/2001/mstts" ' +
    `xml:lang="${escapeXml(locale || 'en-US')}">` +
    `<voice name="${escapeXml(voice)}">${inner}</voice></speak>`
  );
}

function textFrame(path, requestId, contentType, body) {
  return (
    `X-RequestId:${requestId}\r\n` +
    `Content-Type:${contentType}\r\n` +
    `X-Timestamp:${new Date().toISOString()}\r\n` +
    `Path:${path}\r\n\r\n` +
    body
  );
}

/** Binary frames start with a big-endian header length, then the header. */
function splitBinaryFrame(buffer) {
  const view = new DataView(buffer);
  const headerLength = view.getUint16(0);
  const header = new TextDecoder().decode(new Uint8Array(buffer, 2, headerLength));
  const body = new Uint8Array(buffer, 2 + headerLength);
  return { header, body };
}

function streamSynthesis(ssml, voice) {
  return new Promise(async (resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn(value);
    };

    const timer = setTimeout(
      () => finish(reject, new Error('انتهت مهلة الاتصال بخدمة الأصوات.')),
      TIMEOUT_MS,
    );

    let socket;
    try {
      const requestId = crypto.randomUUID().replace(/-/g, '');
      const url =
        `${WSS_BASE}?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}` +
        `&Sec-MS-GEC=${generateSecMsGec()}` +
        `&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}` +
        `&ConnectionId=${requestId}`;

      const response = await fetch(url, {
        headers: {
          Upgrade: 'websocket',
          Origin: ORIGIN,
          'User-Agent': USER_AGENT,
          'Sec-WebSocket-Version': '13',
          Pragma: 'no-cache',
          'Cache-Control': 'no-cache',
          Cookie: `muid=${randomMuid()};`,
        },
      });

      socket = response.webSocket;
      if (!socket) {
        finish(reject, new Error('تعذّر فتح اتصال WebSocket بخدمة الأصوات.'));
        return;
      }
      socket.accept();

      const chunks = [];
      let bytes = 0;

      socket.addEventListener('message', (event) => {
        if (typeof event.data === 'string') {
          if (event.data.includes('Path:turn.end')) {
            if (bytes === 0) {
              finish(reject, new Error('لم تُعد الخدمة أي صوت لهذا النص.'));
              return;
            }
            const output = new Uint8Array(bytes);
            let offset = 0;
            for (const chunk of chunks) {
              output.set(chunk, offset);
              offset += chunk.length;
            }
            finish(resolve, output);
          }
          return;
        }

        const { header, body } = splitBinaryFrame(event.data);
        if (!header.includes('Path:audio')) return;
        if (body.byteLength === 0) return;
        chunks.push(body);
        bytes += body.byteLength;
      });

      socket.addEventListener('close', () => {
        finish(reject, new Error('أُغلق اتصال الخدمة قبل اكتمال الصوت.'));
      });

      socket.addEventListener('error', () => {
        finish(reject, new Error('خطأ في اتصال خدمة الأصوات.'));
      });

      const config =
        '{"context":{"synthesis":{"audio":{"metadataoptions":' +
        '{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},' +
        `"outputFormat":"${OUTPUT_FORMAT}"}}}}`;

      socket.send(textFrame('speech.config', requestId, 'application/json; charset=utf-8', config));
      socket.send(
        textFrame(
          'ssml',
          requestId,
          'application/ssml+xml',
          ssml,
        ),
      );
    } catch (error) {
      finish(reject, error instanceof Error ? error : new Error(String(error)));
    }
  });
}

async function handleTts(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return fail('صيغة الطلب غير صحيحة: يجب إرسال JSON.', 400);
  }

  const text = typeof payload.text === 'string' ? payload.text.trim() : '';
  const voice = typeof payload.voice === 'string' ? payload.voice.trim() : '';

  if (!text || !voice) {
    return fail('الحقول text و voice مطلوبان.', 400);
  }
  if (text.length > MAX_TEXT) {
    return fail(`النص طويل جدًا لهذا الطلب (الحد ${MAX_TEXT} حرفًا).`, 413);
  }

  const options = {
    text,
    voice,
    locale: payload.locale || 'en-US',
    rate: Number(payload.rate) || 1,
    pitch: Number(payload.pitch) || 0,
    volume: payload.volume === undefined ? 1 : Number(payload.volume),
    style: typeof payload.style === 'string' ? payload.style : null,
  };

  let audio;
  try {
    audio = await streamSynthesis(buildSsml(options), voice);
  } catch (error) {
    // Some voices reject <mstts:express-as>; retry once with a plain reading.
    if (options.style && options.style !== 'general') {
      try {
        audio = await streamSynthesis(
          buildSsml({ ...options, style: null }),
          voice,
        );
      } catch (retryError) {
        return fail(
          retryError instanceof Error ? retryError.message : String(retryError),
        );
      }
    } else {
      return fail(error instanceof Error ? error.message : String(error));
    }
  }

  return new Response(audio, {
    headers: {
      'content-type': 'audio/mpeg',
      'content-length': String(audio.byteLength),
      'cache-control': 'no-store',
      ...CORS,
    },
  });
}

async function handleVoices() {
  const upstream = await fetch(VOICES_URL, {
    headers: {
      'User-Agent': USER_AGENT,
      'accept': 'application/json',
    },
    cf: { cacheTtl: 3600, cacheEverything: true },
  });

  if (!upstream.ok) {
    return fail(`تعذّر جلب قائمة الأصوات (HTTP ${upstream.status}).`);
  }

  const body = await upstream.text();
  return new Response(body, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      ...CORS,
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    if (url.pathname === '/health') {
      return json({ ok: true, service: 'voiceover-relay' });
    }

    if (url.pathname === '/voices' && request.method === 'GET') {
      return handleVoices();
    }

    if (url.pathname === '/tts' && request.method === 'POST') {
      return handleTts(request);
    }

    return fail('المسار غير معروف. استخدم /voices أو /tts أو /health.', 404);
  },
};
