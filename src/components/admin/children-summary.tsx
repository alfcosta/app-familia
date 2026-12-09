import { getAvatarById } from "@/lib/avatars";
import type { Profile } from "@/lib/supabase/types";

interface ChildrenSummaryProps {
  childrenProfiles: Profile[];
  pendingCount: number;
  todayApprovedByChild: Record<string, number>;
}

export function ChildrenSummary({
  childrenProfiles,
  pendingCount,
  todayApprovedByChild,
}: ChildrenSummaryProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-bold tracking-tight text-slate-900">
          Resumo da Família
        </h2>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-bold tabular-nums ${
            pendingCount > 0
              ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
          }`}
        >
          {pendingCount}{" "}
          {pendingCount === 1 ? "pendente" : "pendentes"}
        </span>
      </div>

      {childrenProfiles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          Nenhuma conta de filha cadastrada ainda.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {childrenProfiles.map((child) => {
            const avatar = getAvatarById(child.avatar_id);
            const todayCount = todayApprovedByChild[child.id] ?? 0;

            return (
              <div
                key={child.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl shadow-sm ${avatar.bgClass}`}
                  >
                    {avatar.emoji}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {child.display_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {todayCount}{" "}
                      {todayCount === 1
                        ? "aprovada hoje"
                        : "aprovadas hoje"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-xl font-bold tracking-tight text-indigo-600">
                    {child.points_balance}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    pontos
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
