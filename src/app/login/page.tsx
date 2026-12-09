import { LoginForm } from "@/components/login-form";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const sessionExpired = params.reason === "session_expired";

  return (
    <main className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden bg-[#f6f8fc] px-4 py-10">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-violet-400/15 blur-3xl" />

      <div className="relative w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white/90 p-7 shadow-xl shadow-slate-200/60 backdrop-blur-xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl font-bold text-white shadow-lg shadow-indigo-500/25">
            ✓
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tarefas da Família
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Organize a rotina com pontos e conquistas
          </p>
        </div>

        <LoginForm sessionExpired={sessionExpired} />
      </div>
    </main>
  );
}
