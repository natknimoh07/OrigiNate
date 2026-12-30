"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="stack">
      <h1>That didn't load</h1>
      <p>Something went wrong. Your saved work is safe.</p>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
