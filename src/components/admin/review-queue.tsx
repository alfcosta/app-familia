"use client";

import { useState, useTransition } from "react";
import { reviewSubmission } from "@/app/admin/actions";

export interface PendingSubmissionItem {
  id: string;
  childName: string;
  taskTitle: string;
  taskPoints: number;
  submittedAt: string;
  signedUrl: string | null;
}

export function ReviewQueue({ items }: { items: PendingSubmissionItem[] }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [partialPoints, setPartialPoints] = useState<Record<string, number>>(
    {}
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleReview(
    item: PendingSubmissionItem,
    status: "approved" | "partial" | "rejected"
  ) {
    setErrorMsg(null);
    const note = notes[item.id] ?? "";
    const points =
      status === "approved"
        ? item.taskPoints
        : status === "partial"
          ? partialPoints[item.id] ?? Math.floor(item.taskPoints / 2)
          : 0;

    startTransition(async () => {
      const res = await reviewSubmission(item.id, status, points, note);
      if (res.error) {
        setErrorMsg(res.error);
      }
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="px-1 text-base font-bold tracking-tight text-slate-900">
        Fila de Validação Remota
      </h2>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Tudo em dia! Nenhuma tarefa aguardando revisão no momento.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200/70">
                      {item.childName}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                      {item.taskTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {new Date(item.submittedAt).toLocaleString("pt-BR")} •{" "}
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {item.taskPoints} pts
                      </span>
                    </p>
                  </div>
                </div>

                {item.signedUrl ? (
                  <div className="mb-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.signedUrl}
                      alt={`Foto de ${item.taskTitle}`}
                      className="h-52 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mb-3 flex h-32 items-center justify-center rounded-2xl bg-slate-100 text-xs text-slate-500">
                    Foto indisponível
                  </div>
                )}

                <div className="mb-3 space-y-2">
                  <textarea
                    rows={2}
                    placeholder="Observação para a filha (elogio, orientação ou motivo)..."
                    value={notes[item.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />

                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <label htmlFor={`partial-${item.id}`}>
                      Pontos se parcial:
                    </label>
                    <input
                      id={`partial-${item.id}`}
                      type="number"
                      min={1}
                      max={item.taskPoints}
                      value={
                        partialPoints[item.id] ??
                        Math.floor(item.taskPoints / 2)
                      }
                      onChange={(e) =>
                        setPartialPoints((prev) => ({
                          ...prev,
                          [item.id]: Number(e.target.value),
                        }))
                      }
                      className="tabular-nums w-16 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleReview(item, "approved")}
                  className="rounded-xl bg-emerald-600 px-2.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 active:scale-95 disabled:opacity-60"
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleReview(item, "partial")}
                  className="rounded-xl bg-sky-600 px-2.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-500 active:scale-95 disabled:opacity-60"
                >
                  Parcial
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleReview(item, "rejected")}
                  className="rounded-xl bg-rose-600 px-2.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500 active:scale-95 disabled:opacity-60"
                >
                  Recusar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
