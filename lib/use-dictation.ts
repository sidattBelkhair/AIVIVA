"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { canRecognize, createRecognition, type Recognition } from "@/lib/speech";

export type MicProblem = "unsupported" | "denied" | "failed";

/**
 * Speech to text: start() / stop(), with live text sent to onText.
 *
 * We use short recognitions (continuous = false) restarted until the student
 * taps stop: Chrome Android repeats words in continuous mode.
 */
export function useDictation(lang: string, onText: (text: string) => void) {
  const [recording, setRecording] = useState(false);
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const recognition = useRef<Recognition | null>(null);

  const stop = useCallback(() => {
    const current = recognition.current;
    recognition.current = null; // tells onend not to restart
    current?.stop();
    setRecording(false);
  }, []);

  // Leaving the page must release the microphone.
  useEffect(
    () => () => {
      const current = recognition.current;
      recognition.current = null;
      current?.abort();
    },
    [],
  );

  function start(initialText: string) {
    if (recognition.current) return;
    const rec = canRecognize() ? createRecognition() : null;
    if (!rec) {
      setProblem("unsupported");
      return;
    }
    let committed = initialText.trim(); // text of the finished recognitions
    let live = ""; //                      text of the current one
    let silentRuns = 0;

    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (event) => {
      live = Array.from(event.results, (r) => r[0].transcript).join(" ").trim();
      onText(`${committed} ${live}`.trim());
    };
    rec.onerror = ({ error }) => {
      if (error === "no-speech" || error === "aborted") return;
      setProblem(error.includes("not-allowed") ? "denied" : "failed");
      stop();
    };
    rec.onend = () => {
      silentRuns = live ? 0 : silentRuns + 1;
      committed = `${committed} ${live}`.trim();
      live = "";
      if (recognition.current !== rec) return; // stopped by the student
      if (silentRuns >= 3) return stop(); //      nobody is speaking
      try {
        rec.start();
      } catch {
        stop();
      }
    };

    recognition.current = rec;
    setProblem(null);
    try {
      rec.start();
      setRecording(true);
    } catch {
      recognition.current = null;
      setProblem("failed");
    }
  }

  return { recording, problem, start, stop };
}
