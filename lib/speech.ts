const FILLERS = [
  "um", "uh", "erm", "you know", "i mean", "sort of", "kind of",
  "basically", "literally", "actually", "honestly",
];

/** Filler words and pace, counted here because a language model counts unreliably. */
export function measure(transcript: string, seconds: number | null) {
  const text = transcript.toLowerCase().replace(/\u2019/g, "'");
  const words = text.match(/[\p{L}\p{N}']+/gu)?.length ?? 0;
  const fillers = FILLERS.map((word) => ({
    word,
    count: text.match(new RegExp(`(?<![\\p{L}'])${word}(?![\\p{L}'])`, "gu"))?.length ?? 0,
  }))
    .filter((f) => f.count > 0)
    .sort((a, b) => b.count - a.count);
  return {
    words,
    wordsPerMinute: seconds && seconds >= 10 ? Math.round((words / seconds) * 60) : null,
    fillers,
  };
}
