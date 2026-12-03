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
    label: "Aguardando revisão",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  approved: {
    label: "Aprovada",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  partial: {
    label: "Parcial",
    badgeClass: "bg-sky-100 text-sky-800",
  },
  rejected: {
    label: "Não validada",
    badgeClass: "bg-rose-100 text-rose-800",
  },
};

export function BadgesAndHistory({
  badges,
  unlockedBadgeIds,
  submissions,
}: BadgesAndHistoryProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Medalhas Virtuais
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {badges.map((badge) => {
            const unlocked = unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition ${
                  unlocked
                    ? "border-amber-200 bg-amber-50/70"
                    : "border-slate-100 bg-slate-50 opacity-55 grayscale"
                }`}
              >
                <span className="text-2xl">
                  {BADGE_EMOJI[badge.icon] ?? "🏅"}
                </span>
                <p className="mt-1.5 text-xs font-bold text-slate-900">
                  {badge.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {badge.criteria_points} pts
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Histórico de Entregas
        </h2>
        {submissions.length === 0 ? (
          <p className="text-sm text-slate-500">
            Você ainda não enviou nenhuma tarefa.
          </p>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => {
              const meta = STATUS_META[sub.status];
              return (
                <div
                  key={sub.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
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
                      <span className="font-semibold text-indigo-600">
                        +{sub.points_awarded} pts
                      </span>
                    )}
                  </div>

                  {sub.parent_note && (
                    <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold">Obs. dos pais:</span>{" "}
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
