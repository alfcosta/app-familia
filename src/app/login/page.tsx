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
    <main className="flex min-h-screen flex-1 items-center justify-center bg-gradient-to-b from-indigo-50 to-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white shadow-sm">
            ✓
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Tarefas da Família
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Entre com sua conta para acessar seu painel
          </p>
        </div>

        <LoginForm sessionExpired={sessionExpired} />
      </div>
    </main>
  );
}
