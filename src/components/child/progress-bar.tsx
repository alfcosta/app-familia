import type { Badge } from "@/lib/supabase/types";

interface ProgressBarProps {
  pointsBalance: number;
  badges: Badge[];
}

export function ProgressBar({ pointsBalance, badges }: ProgressBarProps) {
  const sortedBadges = [...badges].sort(
    (a, b) => a.criteria_points - b.criteria_points
  );
  const nextBadge = sortedBadges.find((b) => b.criteria_points > pointsBalance);
  const targetPoints = nextBadge ? nextBadge.criteria_points : Math.max(500, pointsBalance);
  const percentage = Math.min(
    100,
    Math.round((pointsBalance / Math.max(1, targetPoints)) * 100)
  );

  return (
    <section className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Progresso de Pontos
          </h2>
          <p className="text-xs text-slate-500">
            {nextBadge
              ? `Faltam ${nextBadge.criteria_points - pointsBalance} pts para "${nextBadge.name}"`
              : "Você desbloqueou todas as medalhas!"}
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          {pointsBalance} / {targetPoints} pts
        </span>
      </div>

      <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </section>
  );
}
