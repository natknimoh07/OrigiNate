"use client";

import { useActionState } from "react";
import { savePhraseAction } from "@/app/actions";
import type { Phrase } from "@/lib/schemas";

function Suggestion({ phrase }: { phrase: Phrase }) {
  const [state, action, pending] = useActionState(savePhraseAction, {});
  return (
    <li className="card">
      <p className="quote">{phrase.phrase}</p>
      <p>{phrase.meaning}</p>
      <p className="muted">“{phrase.example}”</p>
      <form action={action} className="row">
        {Object.entries(phrase).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <button className="quiet" disabled={pending || state.saved}>
          {state.saved ? "Saved" : pending ? "Saving…" : "Save phrase"}
        </button>
        {state.error && <p role="alert" className="error small">{state.error}</p>}
      </form>
    </li>
  );
}

export function PhraseSuggestions({ phrases }: { phrases: Phrase[] }) {
  if (phrases.length === 0) return null;
  return (
    <section className="stack">
      <h2>Worth keeping</h2>
      <ul className="stack">
        {phrases.map((phrase) => <Suggestion key={phrase.phrase} phrase={phrase} />)}
      </ul>
    </section>
  );
}
