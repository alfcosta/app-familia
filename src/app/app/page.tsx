import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ChildHeader } from "@/components/child/child-header";
import { ProgressBar } from "@/components/child/progress-bar";
import { TaskList } from "@/components/child/task-list";
import {
  BadgesAndHistory,
  type SubmissionWithTask,
} from "@/components/child/badges-and-history";
import type { Badge, Task } from "@/lib/supabase/types";

export const instant = false;

export default async function ChildAppPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?reason=session_expired");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, role, avatar_id, points_balance")
    .eq("id", user.id)
    .single();

  if (profile?.role === "admin") {
    redirect("/admin");
  }

  const [tasksRes, submissionsRes, badgesRes, userBadgesRes] = await Promise.all([
    supabase
      .from("tasks")
      .select("*")
      .eq("is_active", true)
      .order("points", { ascending: true }),
    supabase
      .from("task_submissions")
      .select("*, tasks(title)")
      .eq("child_id", user.id)
      .order("submitted_at", { ascending: false })
      .limit(20),
    supabase
      .from("badges")
      .select("*")
      .order("criteria_points", { ascending: true }),
    supabase
      .from("user_badges")
      .select("badge_id")
      .eq("child_id", user.id),
  ]);

  const tasks = (tasksRes.data ?? []) as Task[];
  const submissions = (submissionsRes.data ?? []) as SubmissionWithTask[];
  const badges = (badgesRes.data ?? []) as Badge[];
  const unlockedBadgeIds = (userBadgesRes.data ?? []).map((ub) => ub.badge_id);

  const pendingTaskIds = submissions
    .filter((s) => s.status === "pending_review")
    .map((s) => s.task_id);

  const pointsBalance = profile?.points_balance ?? 0;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <ChildHeader
        displayName={profile?.display_name ?? "Usuária"}
        avatarId={profile?.avatar_id ?? "avatar-star"}
        pointsBalance={pointsBalance}
      />

      <ProgressBar pointsBalance={pointsBalance} badges={badges} />

      <TaskList
        userId={user.id}
        tasks={tasks}
        pendingTaskIds={pendingTaskIds}
      />

      <BadgesAndHistory
        badges={badges}
        unlockedBadgeIds={unlockedBadgeIds}
        submissions={submissions}
      />
    </main>
  );
}
