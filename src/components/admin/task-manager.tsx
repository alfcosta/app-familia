"use client";

import { useRef, useState, useTransition } from "react";
import { createTask, toggleTaskActive } from "@/app/admin/actions";
import type { Task, TaskComplexity } from "@/lib/supabase/types";

const COMPLEXITY_LABELS: Record<TaskComplexity, string> = {
  simple: "Simples • 10 pts",
  moderate: "Moderada • 25 pts",
  complex: "Complexa • 50 pts",
};

export function TaskManager({ tasks }: { tasks: Task[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await createTask(formData);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        formRef.current?.reset();
      }
    });
  }

  function handleToggle(taskId: string, currentActive: boolean) {
    startTransition(async () => {
      await toggleTaskActive(taskId, !currentActive);
    });
  }

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold tracking-tight text-slate-900">
        Gerenciar Tarefas
      </h2>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <form
        ref={formRef}
        action={handleCreate}
        className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <input
            name="title"
            type="text"
            required
            placeholder="Nome da tarefa (ex: Arrumar a cama)"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-4">
          <input
            name="description"
            type="text"
            placeholder="Descrição opcional"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            name="complexity"
            defaultValue="simple"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
          >
            <option value="simple">Simples (10 pts)</option>
            <option value="moderate">Moderada (25 pts)</option>
            <option value="complex">Complexa (50 pts)</option>
          </select>
        </div>
        <div className="sm:col-span-12 flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500 active:scale-95 disabled:opacity-60"
          >
            {isPending ? "Salvando..." : "+ Adicionar Tarefa"}
          </button>
        </div>
      </form>

      {tasks.length === 0 ? (
        <p className="text-xs text-slate-500">Nenhuma tarefa cadastrada.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className={task.is_active ? "" : "opacity-50"}>
                <p className="text-sm font-semibold text-slate-900">
                  {task.title}{" "}
                  <span className="ml-1 text-xs font-medium text-slate-400">
                    ({COMPLEXITY_LABELS[task.complexity]})
                  </span>
                </p>
                {task.description && (
                  <p className="text-xs text-slate-500">{task.description}</p>
                )}
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleToggle(task.id, task.is_active)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  task.is_active
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 hover:bg-emerald-100"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {task.is_active ? "Ativa" : "Inativa"}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
