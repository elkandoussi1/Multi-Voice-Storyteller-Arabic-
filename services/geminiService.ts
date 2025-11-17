import { GoogleGenAI, Modality, GenerateContentResponse } from '@google/genai';
import { decodeBase64, pcmToWav } from '../utils/audioUtils';
import { FormData } from '../types';
import { VOICE_MAPPING } from '../constants';

interface GenerateSpeechParams {
  formData: FormData;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateSpeech({ formData }: GenerateSpeechParams): Promise<string> {
  const { storyText, voiceRole, accent, style, speakingRate, pitchLevel } = formData;

  if (!storyText.trim()) {
    throw new Error('Story text is empty.');
  }

  const voiceName = VOICE_MAPPING[voiceRole];

  const prompt = `Narrate the following Arabic text.
Accent: ${accent}.
Style: ${style}.
Speaking Rate: ${speakingRate.toFixed(2)}x normal speed.
Pitch: ${pitchLevel.toFixed(1)} units.
Text: ${storyText}
`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio =
      response?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error('No audio data received from API. Please check your prompt and API key.');
    }

    // Gemini TTS returns raw PCM 16-bit mono 24000Hz
    const pcmData = decodeBase64(base64Audio);
    const wavBlob = pcmToWav(pcmData, 24000, 1, 16);
    const audioUrl = URL.createObjectURL(wavBlob);

    return audioUrl;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    if (error instanceof Error) {
      throw new Error(error.message || 'An unknown error occurred while generating speech.');
    }
    throw new Error('An unknown error occurred while generating speech.');
  }
}
