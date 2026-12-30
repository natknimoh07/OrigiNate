import { RepResult } from "@/components/rep-result";
import { SpeakingRep } from "@/components/speaking-rep";
import { Tabs } from "@/components/tabs";
import { SPEAKING_PROMPTS } from "@/lib/prompts";
import type { RepFeedback } from "@/lib/schemas";
import { requireAccount } from "@/lib/supabase/server";

export const maxDuration = 120;

export default async function SpeakPage() {
  const { supabase } = await requireAccount();
  const [phrases, reps] = await Promise.all([
    supabase.from("phrases").select("phrase").order("due_at").limit(2),
    supabase
      .from("reps")
      .select("id, prompt, transcript, seconds, feedback, created_at")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  if (phrases.error) throw phrases.error;
  if (reps.error) throw reps.error;

  const today = Math.floor(new Date().getTime() / 86_400_000);
  return (
    <>
      <main className="stack-lg">
        <h1>Speak for a minute</h1>
        <SpeakingRep
          firstPrompt={today % SPEAKING_PROMPTS.length}
          practising={phrases.data.map((p) => p.phrase)}
        />
        {reps.data.length > 0 && (
          <section className="stack">
            <h2>Earlier reps</h2>
            <ul className="list">
              {reps.data.map((rep) => (
                <li key={rep.id}>
                  <details>
                    <summary>{rep.prompt}</summary>
                    <div className="stack">
                      <p className="muted said">{rep.transcript}</p>
                      <RepResult
                        feedback={rep.feedback as RepFeedback}
                        transcript={rep.transcript}
                        seconds={rep.seconds}
                      />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Tabs current="/speak" />
    </>
  );
}
