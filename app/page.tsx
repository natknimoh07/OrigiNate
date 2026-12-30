import { signOutAction } from "@/app/actions";
import { RewordForm } from "@/components/reword-form";
import { RewordingResult } from "@/components/rewording-result";
import { Tabs } from "@/components/tabs";
import type { Rewording } from "@/lib/schemas";
import { requireAccount } from "@/lib/supabase/server";

export const maxDuration = 120;

export default async function SayItBetterPage() {
  const { supabase, email } = await requireAccount();
  const { data, error } = await supabase
    .from("rewordings")
    .select("id, original, result")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;

  return (
    <>
      <main className="stack-lg">
        <h1>Say it better</h1>
        <RewordForm />
        {data.length > 0 && (
          <section className="stack">
            <h2>Earlier</h2>
            <ul className="list">
              {data.map((row) => (
                <li key={row.id}>
                  <details>
                    <summary className="said">{row.original}</summary>
                    <RewordingResult result={row.result as Rewording} />
                  </details>
                </li>
              ))}
            </ul>
          </section>
        )}
        <form action={signOutAction} className="row between">
          <p className="muted small said">{email}</p>
          <button className="text">Sign out</button>
        </form>
      </main>
      <Tabs current="/" />
    </>
  );
}
