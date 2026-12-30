"use client";

import { useActionState, useState } from "react";
import { createAccountAction, signInAction } from "@/app/login/actions";

type Fields = {
  email: string;
  password: string;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
};

/** One form per job, each with one submit button, so the keyboard's "Go" always does the right thing. */
function AccountForm({ creating, onSwitch, ...fields }: Fields & { creating: boolean; onSwitch: () => void }) {
  const [state, action, pending] = useActionState(creating ? createAccountAction : signInAction, {});
  const [shown, setShown] = useState(false);

  if (state.confirmEmail) {
    return (
      <div className="stack" role="status">
        <h2>Check your email</h2>
        <p>
          We sent a link to <strong className="said">{state.confirmEmail}</strong>. Tap it, then come
          back here and sign in.
        </p>
        <button onClick={onSwitch}>Go to sign in</button>
      </div>
    );
  }

  return (
    <div className="stack">
      <h2>{creating ? "Create your account" : "Sign in"}</h2>
      <form action={action} className="stack">
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            value={fields.email}
            onChange={(event) => fields.setEmail(event.target.value)}
          />
        </label>
        <label>
          {creating ? "Choose a password (at least 8 characters)" : "Password"}
          <input
            name="password"
            type={shown ? "text" : "password"}
            autoComplete={creating ? "new-password" : "current-password"}
            autoCapitalize="none"
            required
            minLength={creating ? 8 : undefined}
            value={fields.password}
            onChange={(event) => fields.setPassword(event.target.value)}
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={shown} onChange={(event) => setShown(event.target.checked)} />
          Show password
        </label>
        {state.error && <p role="alert" className="error">{state.error}</p>}
        <button disabled={pending}>
          {creating
            ? pending ? "Creating your account…" : "Create account"
            : pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <button type="button" className="quiet" disabled={pending} onClick={onSwitch}>
        {creating ? "I already have an account" : "New here? Create an account"}
      </button>
    </div>
  );
}

export function LoginForm({ notice }: { notice?: string }) {
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <>
      {notice && !creating && <p className="practise">{notice}</p>}
      <AccountForm
        key={String(creating)}
        creating={creating}
        onSwitch={() => setCreating(!creating)}
        {...{ email, password, setEmail, setPassword }}
      />
    </>
  );
}
