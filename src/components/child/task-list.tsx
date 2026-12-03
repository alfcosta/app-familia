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
  { label: string; badgeClass: string; order: number }
> = {
  simple: {
    label: "Tarefas Simples",
    badgeClass: "bg-emerald-100 text-emerald-800",
    order: 1,
  },
  moderate: {
    label: "Tarefas Moderadas",
    badgeClass: "bg-amber-100 text-amber-800",
    order: 2,
  },
  complex: {
    label: "Tarefas Complexas",
    badgeClass: "bg-purple-100 text-purple-800",
    order: 3,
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
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Tarefas Disponíveis</h2>
        <span className="text-xs text-slate-500">
          {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
        </span>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Nenhuma tarefa cadastrada ainda. Peça aos seus pais para adicionar
          tarefas no painel deles!
        </div>
      ) : (
        (["simple", "moderate", "complex"] as TaskComplexity[]).map((level) => {
          const levelTasks = grouped[level];
          if (levelTasks.length === 0) return null;
          const meta = COMPLEXITY_META[level];

          return (
            <div key={level} className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {meta.label}
              </h3>
              <div className="space-y-2.5">
                {levelTasks.map((task) => {
                  const isPendingReview = pendingTaskIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">
                            {task.title}
                          </p>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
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
                        <span className="shrink-0 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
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
                          className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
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
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Enviar foto da tarefa
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {activeTask.title} (+{activeTask.points} pts)
            </p>

            <form onSubmit={handleSubmitProof} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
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
                  className="block w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setActiveTask(null)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !selectedFile}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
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
