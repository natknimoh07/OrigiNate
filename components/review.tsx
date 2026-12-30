"use client";

import { useState, useTransition } from "react";
import { reviewPhraseAction } from "@/app/actions";
import type { ReviewResult } from "@/lib/schedule";

export type DuePhrase = {
  id: string;
  phrase: string;
  meaning: string;
  example: string;
  replaces: string;
};

export function Review({ due }: { due: DuePhrase[] }) {
  // Kept from the first render, so the list doesn't shift under the reader as reviews are saved.
  const [queue] = useState(due);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const card = queue[index];
  if (!card) {
    return <p className="practise">You're done for now. Go and use one of them today.</p>;
  }

  function answer(result: ReviewResult) {
    startTransition(async () => {
      try {
        await reviewPhraseAction(card.id, result);
        setError("");
        setShown(false);
        setIndex(index + 1);
      } catch {
        setError("Couldn't save that. Please try again.");
      }
    });
  }

  return (
    <section className="card">
      <p className="muted small">{index + 1} of {queue.length}</p>
      {card.replaces ? (
        <p>What could you say instead of <q>{card.replaces}</q>?</p>
      ) : (
        <p>{card.meaning || "Which phrase did you save here?"}</p>
      )}
      {shown ? (
        <>
          <p className="quote">{card.phrase}</p>
          {card.replaces && card.meaning && <p>{card.meaning}</p>}
          {card.example && <p className="muted">“{card.example}”</p>}
          <div className="thirds">
            <button className="quiet" disabled={pending} onClick={() => answer("forgot")}>Forgot</button>
            <button className="quiet" disabled={pending} onClick={() => answer("remembered")}>Knew it</button>
            <button disabled={pending} onClick={() => answer("used")}>I've used it</button>
          </div>
        </>
      ) : (
        <button onClick={() => setShown(true)}>Show the phrase</button>
      )}
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
