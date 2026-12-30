import { PhraseSuggestions } from "@/components/phrase-suggestions";
import type { Rewording } from "@/lib/schemas";

const STYLE = { casual: "Casual", professional: "Professional", eloquent: "Eloquent" };

export function RewordingResult({ result }: { result: Rewording }) {
  return (
    <div className="stack-lg">
      <p>{result.impression}</p>
      <ul className="stack">
        {result.versions.map((version) => (
          <li key={version.style} className="card">
            <h3>{STYLE[version.style]}</h3>
            <p className="quote">{version.text}</p>
            <p className="muted small">{version.why}</p>
          </li>
        ))}
      </ul>
      {result.tips.length > 0 && (
        <section className="stack">
          <h2>What to change</h2>
          <ul className="stack">
            {result.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      )}
      <PhraseSuggestions phrases={result.phrases} />
    </div>
  );
}
