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
  const targetPoints = nextBadge
    ? nextBadge.criteria_points
    : Math.max(500, pointsBalance);
  const percentage = Math.min(
    100,
    Math.round((pointsBalance / Math.max(1, targetPoints)) * 100)
  );

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Próxima Conquista
          </p>
          <h2 className="mt-0.5 text-sm font-bold text-slate-900">
            {nextBadge
              ? `${nextBadge.name} (faltam ${nextBadge.criteria_points - pointsBalance} pts)`
              : "Todas as medalhas desbloqueadas!"}
          </h2>
        </div>
        <span className="tabular-nums rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          {percentage}%
        </span>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-400 tabular-nums">
        <span>{pointsBalance} pts atuais</span>
        <span>Meta: {targetPoints} pts</span>
      </div>
    </section>
  );
}
