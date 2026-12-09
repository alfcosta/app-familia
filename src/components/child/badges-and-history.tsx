import type { Badge, SubmissionStatus, TaskSubmission } from "@/lib/supabase/types";

export interface SubmissionWithTask extends TaskSubmission {
  tasks: { title: string } | null;
}

interface BadgesAndHistoryProps {
  badges: Badge[];
  unlockedBadgeIds: string[];
  submissions: SubmissionWithTask[];
}

const BADGE_EMOJI: Record<string, string> = {
  sparkles: "✨",
  heart: "💖",
  star: "🌟",
  trophy: "🏆",
  crown: "👑",
};

const STATUS_META: Record<
  SubmissionStatus,
  { label: string; badgeClass: string }
> = {
  pending_review: {
    label: "Em revisão",
    badgeClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
  },
  approved: {
    label: "Aprovada",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  },
  partial: {
    label: "Parcial",
    badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/80",
  },
  rejected: {
    label: "Não validada",
    badgeClass: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
  },
};

export function BadgesAndHistory({
  badges,
  unlockedBadgeIds,
  submissions,
}: BadgesAndHistoryProps) {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Medalhas Virtuais
          </h2>
          <span className="text-xs font-semibold text-slate-400 tabular-nums">
            {unlockedBadgeIds.length}/{badges.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {badges.map((badge) => {
            const unlocked = unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition ${
                  unlocked
                    ? "border-amber-200/80 bg-gradient-to-b from-amber-50/90 to-white shadow-sm"
                    : "border-slate-100 bg-slate-50/70 opacity-50 grayscale"
                }`}
              >
                <span className="text-2xl">
                  {BADGE_EMOJI[badge.icon] ?? "🏅"}
                </span>
                <p className="mt-1.5 text-xs font-bold text-slate-900">
                  {badge.name}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
                  {badge.criteria_points} pts
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-bold tracking-tight text-slate-900">
          Histórico de Entregas
        </h2>
        {submissions.length === 0 ? (
          <p className="text-xs text-slate-500">
            Você ainda não enviou nenhuma tarefa.
          </p>
        ) : (
          <div className="space-y-2.5">
            {submissions.map((sub) => {
              const meta = STATUS_META[sub.status];
              return (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {sub.tasks?.title ?? "Tarefa"}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {new Date(sub.submitted_at).toLocaleDateString("pt-BR")}
                    </span>
                    {sub.status !== "pending_review" && (
                      <span className="font-bold text-indigo-600 tabular-nums">
                        +{sub.points_awarded} pts
                      </span>
                    )}
                  </div>

                  {sub.parent_note && (
                    <p className="mt-2.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold text-slate-900">
                        Obs. dos pais:
                      </span>{" "}
                      {sub.parent_note}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
