"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mayUseAi } from "@/lib/access";
import { CoachError, reviewRep, reword } from "@/lib/ai";
import { nextReview, type ReviewResult } from "@/lib/schedule";
import type { RepFeedback, Rewording } from "@/lib/schemas";
import { requireAccount } from "@/lib/supabase/server";

type Account = Awaited<ReturnType<typeof requireAccount>>;

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

const DAILY_LIMIT = Number(process.env.DAILY_AI_LIMIT) || 40;

/** Throws a message for the reader unless this account may make one more AI request today. */
async function claimAiRequest({ supabase, email }: Account) {
  if (!mayUseAi(email)) {
    throw new CoachError("This account can't use the coach yet. Add its email to ALLOWED_EMAILS.");
  }
  const { data, error } = await supabase.rpc("claim_ai_request", { daily_limit: DAILY_LIMIT });
  if (error) {
    console.error("claim_ai_request failed", error);
    throw new CoachError("Something went wrong on our side. Please try again.");
  }
  if (!data) throw new CoachError("You've reached today's limit. It resets at midnight UTC.");
}

function messageFor(error: unknown) {
  if (error instanceof CoachError) return error.message;
  throw error;
}

export type RewordState = {
  original: string;
  situation: string;
  result?: Rewording;
  error?: string;
};

export async function rewordAction(_: RewordState, form: FormData): Promise<RewordState> {
  const account = await requireAccount();
  const original = field(form, "original");
  const situation = field(form, "situation");
  const typed = { original, situation };
  if (!original) return { ...typed, error: "Write something you usually say first." };
  if (original.length > 2000 || situation.length > 300) {
    return { ...typed, error: "That's too long. Try a shorter piece." };
  }

  try {
    await claimAiRequest(account);
    const result = await reword(original, situation);
    const { error } = await account.supabase.from("rewordings").insert({ original, situation, result });
    // The answer is already paid for, so show it even if saving failed.
    if (error) console.error("Saving a rewording failed", error);
    revalidatePath("/");
    return { ...typed, result };
  } catch (error) {
    return { ...typed, error: messageFor(error) };
  }
}

export type RepState = { transcript: string; seconds?: number | null; feedback?: RepFeedback; error?: string };

export async function repAction(_: RepState, form: FormData): Promise<RepState> {
  const account = await requireAccount();
  const prompt = field(form, "prompt").slice(0, 500);
  const transcript = field(form, "transcript");
  const rawSeconds = Math.round(Number(field(form, "seconds")));
  const seconds = rawSeconds >= 1 && rawSeconds <= 600 ? rawSeconds : null;
  if (transcript.split(/\s+/).length < 8) {
    return { transcript, error: "Say a little more first, at least a sentence or two." };
  }
  if (transcript.length > 6000) return { transcript, error: "That's too long. Keep it to a few minutes." };

  try {
    await claimAiRequest(account);
    const { data: practising } = await account.supabase
      .from("phrases")
      .select("phrase")
      .order("due_at")
      .limit(30);
    const feedback = await reviewRep(prompt, transcript, (practising ?? []).map((p) => p.phrase));
    const { error } = await account.supabase
      .from("reps")
      .insert({ prompt, transcript, seconds, feedback });
    if (error) console.error("Saving a rep failed", error);
    revalidatePath("/speak");
    return { transcript, seconds, feedback };
  } catch (error) {
    return { transcript, error: messageFor(error) };
  }
}

export type SaveState = { saved?: boolean; error?: string };

export async function savePhraseAction(_: SaveState, form: FormData): Promise<SaveState> {
  const { supabase } = await requireAccount();
  const phrase = field(form, "phrase").slice(0, 300);
  if (!phrase) return { error: "Write a phrase first." };

  const { error } = await supabase.from("phrases").insert({
    phrase,
    meaning: field(form, "meaning").slice(0, 600),
    example: field(form, "example").slice(0, 600),
    replaces: field(form, "replaces").slice(0, 300),
  });
  // 23505: the phrase is already in the bank, which is what was asked for.
  if (error && error.code !== "23505") {
    console.error("Saving a phrase failed", error);
    return { error: "Couldn't save that. Please try again." };
  }
  revalidatePath("/phrases");
  return { saved: true };
}

export async function reviewPhraseAction(id: string, result: ReviewResult) {
  const { supabase } = await requireAccount();
  const { data: phrase, error } = await supabase
    .from("phrases")
    .select("stage, times_used")
    .eq("id", id)
    .single();
  if (error) throw new Error("Couldn't find that phrase.");

  const next = nextReview(phrase.stage, result);
  const { error: updateError } = await supabase
    .from("phrases")
    .update({
      stage: next.stage,
      due_at: next.dueAt.toISOString(),
      times_used: phrase.times_used + (result === "used" ? 1 : 0),
    })
    .eq("id", id);
  if (updateError) throw new Error("Couldn't save that review.");
  revalidatePath("/phrases");
}

export async function deletePhraseAction(form: FormData) {
  const { supabase } = await requireAccount();
  const { error } = await supabase.from("phrases").delete().eq("id", field(form, "id"));
  if (error) throw new Error("Couldn't delete that phrase.");
  revalidatePath("/phrases");
}

export async function signOutAction() {
  const { supabase } = await requireAccount();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
