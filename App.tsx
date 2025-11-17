import React, {
  useState,
  useCallback,
  useEffect,
  FC,
  ChangeEvent,
} from 'react';

import { FormData, VoiceRole, Accent, Style } from './types';
import {
  VOICE_ROLE_OPTIONS,
  ACCENT_OPTIONS,
  STYLE_OPTIONS,
  STYLE_PRESETS,
} from './constants';
import { generateSpeech } from './services/geminiService';
import Loader from './components/Loader';
import FormControl from './components/FormControl';
import AudioPlayer from './components/AudioPlayer';

const App: FC = () => {
  const [formData, setFormData] = useState<FormData>({
    storyText:
      'أهلاً بك في عالم القصص الصوتية. اكتب قصتك هنا باللغة العربية.',
    voiceRole: VoiceRole.DeepMale,
    accent: Accent.Egyptian,
    style: Style.Storytelling,
    speakingRate: 1.0,
    pitchLevel: 0.0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isStyleCustomizable, setIsStyleCustomizable] = useState(true);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    const preset = STYLE_PRESETS[formData.style];

    if (!Object.keys(preset).length || formData.style === Style.Storytelling) {
      setIsStyleCustomizable(true);
      return;
    }

    setIsStyleCustomizable(false);
    setFormData((prev) => ({
      ...prev,
      speakingRate: preset.speakingRate ?? prev.speakingRate,
      pitchLevel: preset.pitchLevel ?? prev.pitchLevel,
    }));
  }, [formData.style]);
  
  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value, type } = e.target;
      
      setFormData((prev) => ({
          ...prev,
          [name]: type === 'range' ? parseFloat(value) : value
      }));
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!formData.storyText.trim()) {
        setError('Please enter some story text.');
        return;
      }

      setIsLoading(true);
      setError(null);

      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });

      try {
        const url = await generateSpeech({ formData });
        setAudioUrl(url);
      } catch (err) {
        if (err instanceof Error) {
          setError(`Error: ${err.message}`);
        } else {
          setError('An unknown error occurred.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [formData],
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Multi-Voice Arabic Storyteller
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            Bring your Arabic stories to life with a selection of voices and
            styles.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="bg-gray-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-700 space-y-6"
        >
          <div>
            <label
              htmlFor="storyText"
              className="block mb-2 text-sm font-medium text-gray-300"
            >
              Your Story (النص)
            </label>
            <textarea
              id="storyText"
              name="storyText"
              rows={6}
              value={formData.storyText}
              onChange={handleInputChange}
              className="bg-gray-700 border border-gray-600 text-white text-lg rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-4 transition duration-200 font-cairo"
              placeholder="اكتب قصتك هنا..."
              dir="rtl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormControl
              name="voiceRole"
              label="Voice Role"
              value={formData.voiceRole}
              onChange={handleInputChange}
              options={VOICE_ROLE_OPTIONS}
            />
            <FormControl
              name="accent"
              label="Accent"
              value={formData.accent}
              onChange={handleInputChange}
              options={ACCENT_OPTIONS}
            />
            <FormControl
              name="style"
              label="Narration Style"
              value={formData.style}
              onChange={handleInputChange}
              options={STYLE_OPTIONS}
            />
          </div>

          <div className="space-y-6 pt-4 border-t border-gray-700">
            <FormControl
              name="speakingRate"
              label="Speaking Rate"
              type="slider"
              value={formData.speakingRate}
              onChange={handleInputChange}
              min={0.5}
              max={2.0}
              step={0.05}
              disabled={!isStyleCustomizable}
            />
            <FormControl
              name="pitchLevel"
              label="Pitch Level"
              type="slider"
              value={formData.pitchLevel}
              onChange={handleInputChange}
              min={-20}
              max={20}
              step={0.5}
              disabled={!isStyleCustomizable}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-4 px-4 rounded-lg text-lg transition duration-300 transform hover:scale-105 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Processing...
              </>
            ) : (
              'Generate Story'
            )}
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center justify-center min-h-[180px]">
          {isLoading && <Loader />}
          {error && (
            <div className="text-red-400 bg-red-900/50 p-4 rounded-lg w-full max-w-2xl text-center">
              {error}
            </div>
          )}
          {audioUrl && !isLoading && <AudioPlayer audioUrl={audioUrl} />}
        </div>
      </main>
    </div>
  );
};

export default App;
