import { LoginForm } from "@/components/login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { from } = await searchParams;
  return (
    <main className="stack-lg">
      <div className="stack">
        <h1>OrigiNate</h1>
        <p className="muted">Say it better.</p>
      </div>
      <LoginForm
        notice={from === "email" ? "If you've just confirmed your email, sign in here." : undefined}
      />
    </main>
  );
}
