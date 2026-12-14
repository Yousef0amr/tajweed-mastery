import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Dedicated v1beta client required for Gemini 3.8 TTS speechMetadata & speechConfig
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type TtsMode = 'letter' | 'syllable' | 'quran' | 'verse';

// Bounded in-memory cache for generated WAV base64 payloads
const MAX_CACHE_ENTRIES = 250;
const ttsCache = new Map<string, string>();

function getCachedAudio(key: string): string | undefined {
  const hit = ttsCache.get(key);
  if (hit) {
    // Refresh LRU order
    ttsCache.delete(key);
    ttsCache.set(key, hit);
  }
  return hit;
}

function setCachedAudio(key: string, base64Wav: string) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, base64Wav);
}

function getSpeechStyle(mode: TtsMode): string {
  switch (mode) {
    case 'syllable':
      return 'Slow, crystal-clear Classical Arabic Tajweed teacher pronouncing a single vocalized Arabic phonetic syllable with exact Makhraj articulation, exact harakah vowel length, and clean pause.';
    case 'letter':
      return 'Warm, authoritative Classical Arabic Tajweed teacher articulating the Arabic letter name and its vocalized pronunciation forms slowly and clearly with exact Makharij al-Huruf.';
    case 'quran':
      return 'Reverent, calm, measured Classical Arabic Tajweed recitation voice reading the vocalized Arabic phrase clearly and slowly with proper lengthening (Madd) and articulation.';
    case 'verse':
      return 'Eloquent Classical Arabic scholar reciting classical Tajweed poetry slowly with clear meter and exact diacritics.';
    default:
      return 'Clear Classical Arabic Tajweed instructor speaking slowly and distinctly.';
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'letter';
      const mode: TtsMode =
        rawMode === 'syllable' || rawMode === 'quran' || rawMode === 'verse' || rawMode === 'letter'
          ? rawMode
          : 'letter';

      if (!rawText) {
        res.status(400).json({ error: 'النص المطلوب نطقه غير صالح.' });
        return;
      }

      if (rawText.length > 420) {
        res.status(400).json({ error: 'النص أطول من الحد المسموح للنطق الفوري.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'خدمة النطق الصوتي تتطلب تفعيل مفتاح GEMINI_API_KEY في إعدادات التطبيق.',
        });
        return;
      }

      const cacheKey = `${mode}::${rawText}`;
      const cached = getCachedAudio(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: rawText,
                speechMetadata: {
                  style: getSpeechStyle(mode),
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'تعذّر توليد الصوت من الخادم، يرجى المحاولة مرة أخرى.',
        });
        return;
      }

      setCachedAudio(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown TTS error';
      console.error('[TTS API Error]:', message);
      res.status(500).json({
        error: 'تعذّر تشغيل النطق الصوتي الآن. يرجى المحاولة بعد قليل.',
        detail: message,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

void createServer();
