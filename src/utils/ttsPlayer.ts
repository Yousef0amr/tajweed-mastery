export type TtsMode = 'letter' | 'syllable' | 'quran' | 'verse';

interface PlayOptions {
  text: string;
  mode: TtsMode;
  id: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

const clientAudioCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;

function base64ToWavObjectUrl(base64: string, mimeType = 'audio/wav'): string {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function stopArabicAudio(): void {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

export async function playArabicAudio(options: PlayOptions): Promise<void> {
  const { text, mode, onStart, onEnd, onError } = options;
  stopArabicAudio();

  const cacheKey = `${mode}::${text}`;
  const controller = new AbortController();
  activeAbortController = controller;

  try {
    let audioUrl = clientAudioCache.get(cacheKey);

    if (!audioUrl) {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mode }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!response.ok || !payload.audioBase64) {
        throw new Error(payload.error || 'تعذّر تحميل الصوت، يرجى المحاولة مرة أخرى.');
      }

      audioUrl = base64ToWavObjectUrl(payload.audioBase64, payload.mimeType || 'audio/wav');
      clientAudioCache.set(cacheKey, audioUrl);
    }

    if (controller.signal.aborted) {
      return;
    }

    const audio = new Audio(audioUrl);
    activeAudio = audio;

    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      onEnd?.();
    };

    audio.onerror = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      onError?.('تعذّر تشغيل الملف الصوتي في المتصفح.');
    };

    onStart?.();
    await audio.play();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    const msg =
      err instanceof Error
        ? err.message
        : 'تعذّر تشغيل النطق الصوتي الآن.';
    onError?.(msg);
  }
}
