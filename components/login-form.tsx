"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/login/actions";

export function LoginForm({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState(loginAction, { email: "", notice });
  return (
    <form action={action} className="stack">
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required defaultValue={state.email} />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button name="intent" value="sign-in" disabled={pending}>Sign in</button>
      <button name="intent" value="create" className="quiet" disabled={pending}>Create an account</button>
      {state.notice && <p role="status">{state.notice}</p>}
      {state.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
