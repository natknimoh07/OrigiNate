"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; confirmEmail?: string };

const credentials = (form: FormData) => ({
  email: String(form.get("email") ?? "").trim(),
  password: String(form.get("password") ?? ""),
});

function explain(error: AuthError) {
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match an account. If you're new, create an account below.";
    case "email_not_confirmed":
      return "This account is waiting for you to confirm it. Tap the link in the email we sent you, then sign in.";
    case "user_already_exists":
    case "email_exists":
      return "You already have an account with this email. Sign in instead.";
    case "weak_password":
      return `Choose a stronger password. ${error.message}`;
    case "email_address_invalid":
      return "That email address doesn't look right. Check it for typos.";
    case "email_address_not_authorized":
      return "The app can't send a confirmation email to this address yet. Use the email you use for Supabase, or add this account from the Supabase dashboard.";
    case "over_email_send_rate_limit":
      return "Too many confirmation emails have been sent. Wait an hour, then try again.";
    default:
      console.error("Auth request failed", error.code, error.message);
      return error.message;
  }
}

export async function signInAction(_: LoginState, form: FormData): Promise<LoginState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(credentials(form));
  if (error) return { error: explain(error) };
  redirect("/");
}

export async function createAccountAction(_: LoginState, form: FormData): Promise<LoginState> {
  const { email, password } = credentials(form);
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: explain(error) };
  if (data.session) redirect("/");
  // Supabase answers a repeat sign-up with a made-up user that has no identities.
  if (data.user?.identities?.length === 0) {
    return { error: "You already have an account with this email. Sign in instead." };
  }
  return { confirmEmail: email };
}
