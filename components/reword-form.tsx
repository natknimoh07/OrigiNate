"use client";

import { useActionState } from "react";
import { rewordAction } from "@/app/actions";
import { RewordingResult } from "@/components/rewording-result";

export function RewordForm() {
  const [state, action, pending] = useActionState(rewordAction, { original: "", situation: "" });
  return (
    <div className="stack-lg">
      <form action={action} className="stack">
        <label>
          What do you usually say?
          <textarea
            name="original"
            maxLength={2000}
            required
            defaultValue={state.original}
            placeholder="I just wanted to check if maybe you had time to look at it"
          />
        </label>
        <label>
          When do you say it? (optional)
          <input
            name="situation"
            maxLength={300}
            defaultValue={state.situation}
            placeholder="Chasing a client for a reply"
          />
        </label>
        <button disabled={pending}>{pending ? "Finding better words…" : "Say it better"}</button>
        {state.error && <p role="alert" className="error">{state.error}</p>}
      </form>
      {state.result && !pending && (
        <div aria-live="polite">
          <RewordingResult key={JSON.stringify(state.result)} result={state.result} />
        </div>
      )}
    </div>
  );
}
