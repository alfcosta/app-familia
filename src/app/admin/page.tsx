import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import { ChildrenSummary } from "@/components/admin/children-summary";
import {
  ReviewQueue,
  type PendingSubmissionItem,
} from "@/components/admin/review-queue";
import { TaskManager } from "@/components/admin/task-manager";
import { HistoryReport, type HistoryItem } from "@/components/admin/history-report";
import { PushOptIn } from "@/components/admin/push-opt-in";
import type { Profile, SubmissionStatus, Task } from "@/lib/supabase/types";

export const instant = false;

interface SubmissionRow {
  id: string;
  child_id: string;
  status: SubmissionStatus;
  photo_path: string;
  points_awarded: number;
  parent_note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  tasks: { title: string; points: number } | null;
  profiles: { display_name: string } | null;
}

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?reason=session_expired");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/app");
  }

  const [childrenRes, tasksRes, submissionsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("role", "child")
      .order("display_name", { ascending: true }),
    supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("task_submissions")
      .select("*, tasks(title, points), profiles!task_submissions_child_id_fkey(display_name)")
      .order("submitted_at", { ascending: false })
      .limit(50),
  ]);

  const childrenProfiles = (childrenRes.data ?? []) as Profile[];
  const tasks = (tasksRes.data ?? []) as Task[];
  const submissions = (submissionsRes.data ?? []) as unknown as SubmissionRow[];

  const pendingRows = submissions.filter((s) => s.status === "pending_review");
  const reviewedRows = submissions.filter((s) => s.status !== "pending_review");

  const todayIsoDate = new Date().toISOString().slice(0, 10);
  const todayApprovedByChild: Record<string, number> = {};
  for (const row of reviewedRows) {
    if (
      (row.status === "approved" || row.status === "partial") &&
      row.reviewed_at?.startsWith(todayIsoDate)
    ) {
      todayApprovedByChild[row.child_id] =
        (todayApprovedByChild[row.child_id] ?? 0) + 1;
    }
  }

  const pendingItems: PendingSubmissionItem[] = await Promise.all(
    pendingRows.map(async (row) => {
      const { data: signed } = await supabase.storage
        .from("task-proofs")
        .createSignedUrl(row.photo_path, 120);

      return {
        id: row.id,
        childName: row.profiles?.display_name ?? "Filha",
        taskTitle: row.tasks?.title ?? "Tarefa",
        taskPoints: row.tasks?.points ?? 0,
        submittedAt: row.submitted_at,
        signedUrl: signed?.signedUrl ?? null,
      };
    })
  );

  const historyItems: HistoryItem[] = reviewedRows.slice(0, 20).map((row) => ({
    id: row.id,
    childName: row.profiles?.display_name ?? "Filha",
    taskTitle: row.tasks?.title ?? "Tarefa",
    status: row.status,
    pointsAwarded: row.points_awarded,
    parentNote: row.parent_note,
    reviewedAt: row.reviewed_at,
  }));

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6">
      <header className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Painel dos Pais (Admin)
          </p>
          <h1 className="text-xl font-bold text-slate-900">
            Olá, {profile?.display_name ?? "Administrador"}!
          </h1>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Sair
          </button>
        </form>
      </header>

      <PushOptIn />

      <ChildrenSummary
        childrenProfiles={childrenProfiles}
        pendingCount={pendingItems.length}
        todayApprovedByChild={todayApprovedByChild}
      />

      <ReviewQueue items={pendingItems} />

      <TaskManager tasks={tasks} />

      <HistoryReport items={historyItems} />
    </main>
  );
}
