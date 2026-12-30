import { PhraseSuggestions } from "@/components/phrase-suggestions";
import type { RepFeedback } from "@/lib/schemas";
import { measure } from "@/lib/speech";

export function RepResult({
  feedback,
  transcript,
  seconds,
}: {
  feedback: RepFeedback;
  transcript: string;
  seconds: number | null;
}) {
  const { words, wordsPerMinute, fillers } = measure(transcript, seconds);
  return (
    <div className="stack-lg">
      <section className="stack">
        <p>{feedback.strength}</p>
        <p className="muted small">
          {words} words{wordsPerMinute ? `, ${wordsPerMinute} a minute` : ""}.{" "}
          {fillers.length > 0
            ? `Possible fillers: ${fillers.map((f) => `${f.word} (${f.count})`).join(", ")}.`
            : "No filler words picked up."}
        </p>
      </section>
      <section className="stack">
        <h2>On your best day</h2>
        <p className="card quote">{feedback.sharper}</p>
      </section>
      {feedback.changes.length > 0 && (
        <section className="stack">
          <h2>What changed</h2>
          <ul className="stack">
            {feedback.changes.map((change) => (
              <li key={change.said} className="card">
                <p><del>{change.said}</del></p>
                <p className="quote">{change.better}</p>
                <p className="muted small">{change.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <PhraseSuggestions phrases={feedback.phrases} />
    </div>
  );
}
