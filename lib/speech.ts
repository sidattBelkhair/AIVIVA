// Small helpers around the Web Speech API. TypeScript has no types for
// SpeechRecognition, so we declare only the parts we use.

export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

export type RecognitionEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

/** Returns a recognizer, or null when the browser has none (Firefox). */
export function createRecognition(): Recognition | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function canRecognize(): boolean {
  return "SpeechRecognition" in window || "webkitSpeechRecognition" in window;
}

/** Picks a voice: exact region first (fr-FR), then the same language (fr-CA). */
export function pickVoice<V extends { lang: string }>(
  voices: V[],
  lang: string,
): V | undefined {
  // Android writes "fr_FR" where desktop browsers write "fr-FR".
  const code = (v: V) => v.lang.replace("_", "-").toLowerCase();
  const wanted = lang.toLowerCase();
  return (
    voices.find((v) => code(v) === wanted) ??
    voices.find((v) => code(v).split("-")[0] === wanted.split("-")[0])
  );
}

/** Chrome cuts long utterances after ~15 s, so we speak sentence by sentence. */
export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?؟…]+[.!?؟…]*\s*/g) ?? [text])
    .map((s) => s.trim())
    .filter(Boolean);
}
