"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image-compression";
import { submitTaskProof } from "@/app/app/actions";
import type { Task, TaskComplexity } from "@/lib/supabase/types";

interface TaskListProps {
  userId: string;
  tasks: Task[];
  pendingTaskIds: string[];
}

const COMPLEXITY_META: Record<
  TaskComplexity,
  { label: string; pillClass: string }
> = {
  simple: {
    label: "Simples",
    pillClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  },
  moderate: {
    label: "Moderadas",
    pillClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
  },
  complex: {
    label: "Complexas",
    pillClass: "bg-violet-50 text-violet-700 ring-1 ring-violet-200/80",
  },
};

export function TaskList({ userId, tasks, pendingTaskIds }: TaskListProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const grouped: Record<TaskComplexity, Task[]> = {
    simple: tasks.filter((t) => t.complexity === "simple"),
    moderate: tasks.filter((t) => t.complexity === "moderate"),
    complex: tasks.filter((t) => t.complexity === "complex"),
  };

  async function handleSubmitProof(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTask || !selectedFile) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const compressedBlob = await compressImage(selectedFile);
      const fileName = `${crypto.randomUUID()}.jpg`;
      const photoPath = `${userId}/${fileName}`;

      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("task-proofs")
        .upload(photoPath, compressedBlob, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        throw new Error("Falha ao enviar a foto. Tente novamente.");
      }

      const result = await submitTaskProof(activeTask.id, photoPath);
      if (result.error) {
        throw new Error(result.error);
      }

      setFeedback({
        type: "success",
        text: `Foto enviada! "${activeTask.title}" está aguardando revisão dos pais.`,
      });
      setActiveTask(null);
      setSelectedFile(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Erro inesperado ao enviar tarefa.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold tracking-tight text-slate-900">
          Tarefas do Dia
        </h2>
        <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
          {tasks.length} {tasks.length === 1 ? "disponível" : "disponíveis"}
        </span>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Nenhuma tarefa cadastrada ainda. Peça aos seus pais para adicionar
          tarefas!
        </div>
      ) : (
        (["simple", "moderate", "complex"] as TaskComplexity[]).map((level) => {
          const levelTasks = grouped[level];
          if (levelTasks.length === 0) return null;
          const meta = COMPLEXITY_META[level];

          return (
            <div key={level} className="space-y-2.5">
              <h3 className="px-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                {meta.label}
              </h3>
              <div className="space-y-2.5">
                {levelTasks.map((task) => {
                  const isPendingReview = pendingTaskIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-indigo-200"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {task.title}
                          </p>
                          <span
                            className={`tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.pillClass}`}
                          >
                            +{task.points} pts
                          </span>
                        </div>
                        {task.description && (
                          <p className="mt-1 text-xs text-slate-500">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {isPendingReview ? (
                        <span className="shrink-0 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/70">
                          Em revisão
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTask(task);
                            setSelectedFile(null);
                            setFeedback(null);
                          }}
                          className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500 active:scale-95"
                        >
                          Concluir
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}

      {activeTask && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Comprovar Conclusão
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              {activeTask.title}
            </h3>
            <p className="text-xs font-medium text-slate-500">
              Vale +{activeTask.points} pontos após aprovação
            </p>

            <form onSubmit={handleSubmitProof} className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Tire uma foto ou escolha da galeria
                </label>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  required
                  onChange={(e) =>
                    setSelectedFile(e.target.files?.[0] ?? null)
                  }
                  className="block w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 file:mr-3 file:rounded-xl file:border-0 file:bg-indigo-600 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white"
                />
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setActiveTask(null)}
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !selectedFile}
                  className="flex-1 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60"
                >
                  {isSubmitting ? "Enviando..." : "Enviar Foto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
