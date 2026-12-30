import { deletePhraseAction } from "@/app/actions";
import { AddPhrase } from "@/components/add-phrase";
import { Review } from "@/components/review";
import { Tabs } from "@/components/tabs";
import { requireAccount } from "@/lib/supabase/server";

export default async function PhrasesPage() {
  const { supabase } = await requireAccount();
  const { data, error } = await supabase
    .from("phrases")
    .select("id, phrase, meaning, example, replaces, due_at, times_used")
    .order("created_at", { ascending: false });
  if (error) throw error;

  const now = new Date().getTime();
  const due = data
    .filter((p) => Date.parse(p.due_at) <= now)
    .sort((a, b) => Date.parse(a.due_at) - Date.parse(b.due_at))
    .slice(0, 10);

  return (
    <>
      <main className="stack-lg">
        <h1>Your phrases</h1>
        {data.length === 0 ? (
          <p>Nothing saved yet. Save phrases from “Say it better” or “Speak”, and they'll come back here to practise until they're yours.</p>
        ) : (
          <Review due={due} />
        )}
        <AddPhrase />
        {data.length > 0 && (
          <section className="stack">
            <h2>All {data.length}</h2>
            <ul className="list">
              {data.map((p) => (
                <li key={p.id}>
                  <details>
                    <summary className="said">{p.phrase}</summary>
                    <div className="stack">
                      {p.meaning && <p>{p.meaning}</p>}
                      {p.example && <p className="muted">“{p.example}”</p>}
                      {p.replaces && <p className="small">Instead of: {p.replaces}</p>}
                      <form action={deletePhraseAction} className="row between">
                        <span className="muted small">
                          Used in real life: {p.times_used}
                        </span>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="text">Delete</button>
                      </form>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Tabs current="/phrases" />
    </>
  );
}
