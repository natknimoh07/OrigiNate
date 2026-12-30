"use client";

import { useActionState } from "react";
import { savePhraseAction } from "@/app/actions";

export function AddPhrase() {
  const [state, action, pending] = useActionState(savePhraseAction, {});
  return (
    <details>
      <summary>Add a phrase you heard</summary>
      <form action={action} className="stack">
        <label>
          Phrase
          <input name="phrase" maxLength={300} required />
        </label>
        <label>
          What it means (optional)
          <input name="meaning" maxLength={600} />
        </label>
        <label>
          What you'd normally say instead (optional)
          <input name="replaces" maxLength={300} />
        </label>
        <button disabled={pending}>{pending ? "Saving…" : "Save phrase"}</button>
        {state.saved && !pending && <p role="status">Saved.</p>}
        {state.error && <p role="alert" className="error">{state.error}</p>}
      </form>
    </details>
  );
}
