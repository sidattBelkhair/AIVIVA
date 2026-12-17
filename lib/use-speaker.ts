"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pickVoice, splitSentences } from "@/lib/speech";

/** Text to speech. If the device has no voice for the language: text only. */
export function useSpeaker(lang: string) {
  const [speaking, setSpeaking] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  // Each speak() gets a number, so a cancelled speech cannot change the state.
  const run = useRef(0);

  const cancel = useCallback(() => {
    run.current++;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    async (text: string) => {
      cancel();
      const id = run.current;
      const voice = pickVoice(await loadVoices(), lang);
      if (id !== run.current) return; // cancelled while loading
      setNoVoice(!voice);
      if (!voice) return;

      const sentences = splitSentences(text);
      sentences.forEach((sentence, i) => {
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.onend = utterance.onerror = () => {
          if (id === run.current && i === sentences.length - 1) setSpeaking(false);
        };
        window.speechSynthesis.speak(utterance);
      });
      setSpeaking(true);
    },
    [cancel, lang],
  );

  useEffect(() => cancel, [cancel]); // silence when leaving the page

  return { speaking, noVoice, speak, cancel };
}

/** Chrome loads its voices late: wait for them, one second at most. */
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!("speechSynthesis" in window)) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  if (voices.length > 0) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1000);
  });
}
