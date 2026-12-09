import type { SubmissionStatus } from "@/lib/supabase/types";

export interface HistoryItem {
  id: string;
  childName: string;
  taskTitle: string;
  status: SubmissionStatus;
  pointsAwarded: number;
  parentNote: string | null;
  reviewedAt: string | null;
}

const STATUS_BADGE: Record<SubmissionStatus, { label: string; cls: string }> = {
  pending_review: {
    label: "Pendente",
    cls: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
  },
  approved: {
    label: "Aprovada",
    cls: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  },
  partial: {
    label: "Parcial",
    cls: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/80",
  },
  rejected: {
    label: "Não validada",
    cls: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
  },
};

export function HistoryReport({ items }: { items: HistoryItem[] }) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-base font-bold tracking-tight text-slate-900">
        Histórico de Validações
      </h2>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500">
          Nenhuma validação registrada ainda.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const badge = STATUS_BADGE[item.status];
            return (
              <div
                key={item.id}
                className="flex flex-col gap-1.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.childName} — {item.taskTitle}
                  </p>
                  {item.parentNote && (
                    <p className="text-xs text-slate-600">
                      Obs.: {item.parentNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums text-xs font-bold text-indigo-600">
                    +{item.pointsAwarded} pts
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  {item.reviewedAt && (
                    <span className="text-[11px] text-slate-400">
                      {new Date(item.reviewedAt).toLocaleDateString("pt-BR")}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
