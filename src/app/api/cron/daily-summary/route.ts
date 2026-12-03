import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyAdmins } from "@/lib/push";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const [pendingRes, todayReviewedRes, childrenRes] = await Promise.all([
    supabase
      .from("task_submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending_review"),
    supabase
      .from("task_submissions")
      .select("id", { count: "exact", head: true })
      .in("status", ["approved", "partial"])
      .gte("reviewed_at", todayStart.toISOString()),
    supabase
      .from("profiles")
      .select("display_name, points_balance")
      .eq("role", "child"),
  ]);

  const pendingCount = pendingRes.count ?? 0;
  const approvedToday = todayReviewedRes.count ?? 0;
  const balances = (childrenRes.data ?? [])
    .map((c) => `${c.display_name}: ${c.points_balance} pts`)
    .join(" | ");

  await notifyAdmins({
    title: "Resumo Diário — Tarefas da Família",
    body: `Aprovadas hoje: ${approvedToday} • Pendentes: ${pendingCount}${balances ? ` • ${balances}` : ""}`,
    url: "/admin",
  });

  return NextResponse.json({
    ok: true,
    approvedToday,
    pendingCount,
  });
}
