import type { Lang } from "@/lib/schemas";

// One place for every limit and constant shared by the browser and the server.

/** Codes used by the Web Speech API (recognition and synthesis). */
export const SPEECH_LANG: Record<Lang, string> = {
  ar: "ar-SA",
  fr: "fr-FR",
  en: "en-US",
};

/** Language names shown in their own language, so anyone can recognise theirs. */
export const LANG_LABEL: Record<Lang, string> = {
  ar: "العربية",
  fr: "Français",
  en: "English",
};

export const MAX_FOLLOW_UPS = 2;
export const MAX_TURNS = 20;
export const MAX_SESSIONS = 10;
export const DEFAULT_PAGE_COUNT = 30;

/** Browser-side caps. The server enforces its own caps from the env vars. */
export const MAX_MATERIAL_CHARS = 60000;
export const MAX_ANSWER_CHARS = 2000;
/** /api/turn only receives the pages around the current question. */
export const MAX_EXCERPT_CHARS = 12000;
