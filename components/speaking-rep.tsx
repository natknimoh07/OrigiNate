"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { repAction } from "@/app/actions";
import { RepResult } from "@/components/rep-result";
import { SPEAKING_PROMPTS } from "@/lib/prompts";

// The parts of the browser's speech recognition used here; TypeScript doesn't ship types for it.
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
  abort(): void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function SpeakingRep({ firstPrompt, practising }: { firstPrompt: number; practising: string[] }) {
  const [state, action, pending] = useActionState(repAction, { transcript: "" });
  const [promptIndex, setPromptIndex] = useState(firstPrompt);
  const [transcript, setTranscript] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState("");
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => {
    if (!listening) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [listening]);

  useEffect(() => () => recognition.current?.abort(), []);

  function start() {
    const speech = window as SpeechWindow;
    const Speech = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    const useKeyboard = "Tap the box and use the microphone on your keyboard instead.";
    if (!Speech) {
      setProblem(`This browser can't listen directly. ${useKeyboard}`);
      return;
    }
    const session = new Speech();
    const before = transcript.trim();
    session.lang = navigator.language.startsWith("en") ? navigator.language : "en-GB";
    session.continuous = true;
    session.interimResults = true;
    session.onresult = ({ results }) => {
      const heard = Array.from(results, (r) => r[0].transcript.trim()).join(" ");
      setTranscript([before, heard].filter(Boolean).join(" "));
    };
    session.onerror = ({ error }) => {
      if (error === "aborted") return;
      setProblem(
        error === "no-speech"
          ? "I didn't hear anything. Try again."
          : error === "not-allowed"
            ? `The microphone is blocked for this site. ${useKeyboard}`
            : `Listening stopped working. ${useKeyboard}`,
      );
    };
    session.onend = () => setListening(false);
    recognition.current = session;
    setProblem("");
    if (!before) setSeconds(0);
    session.start();
    setListening(true);
  }

  // Starts a fresh rep. Any feedback already on screen stays until the next one replaces it.
  function newPrompt() {
    setPromptIndex((promptIndex + 1) % SPEAKING_PROMPTS.length);
    setTranscript("");
    setSeconds(0);
    setProblem("");
  }

  const prompt = SPEAKING_PROMPTS[promptIndex];

  return (
    <div className="stack-lg">
      <section className="stack">
        <p className="quote">{prompt}</p>
        {practising.length > 0 && (
          <p className="practise">Try to work in: {practising.join(", ")}</p>
        )}
        <div className="row">
          {listening ? (
            <button className="recording" onClick={() => recognition.current?.stop()}>
              Stop ({clock(seconds)})
            </button>
          ) : (
            <button onClick={start} disabled={pending}>
              {transcript ? "Keep talking" : "Start talking"}
            </button>
          )}
          <button
            className="quiet"
            disabled={listening || pending}
            onClick={newPrompt}
          >
            New prompt
          </button>
        </div>
        {problem && <p role="alert" className="error">{problem}</p>}
      </section>

      <form action={action} className="stack">
        <input type="hidden" name="prompt" value={prompt} />
        <input type="hidden" name="seconds" value={seconds} />
        <label>
          What you said
          <textarea
            name="transcript"
            maxLength={6000}
            value={transcript}
            readOnly={listening}
            onChange={(event) => {
              setTranscript(event.target.value);
              if (!event.target.value) setSeconds(0);
            }}
            placeholder="Aim for about a minute. Fix any misheard words before you send it."
          />
        </label>
        <button disabled={pending || listening || !transcript.trim()}>
          {pending ? "Listening back…" : "Get feedback"}
        </button>
        {state.error && <p role="alert" className="error">{state.error}</p>}
      </form>

      {state.feedback && !pending && (
        <div aria-live="polite">
          <RepResult
            key={JSON.stringify(state.feedback)}
            feedback={state.feedback}
            transcript={state.transcript}
            seconds={state.seconds ?? null}
          />
        </div>
      )}
    </div>
  );
}
