"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TaskComplexity } from "@/lib/supabase/types";

const COMPLEXITY_POINTS: Record<TaskComplexity, number> = {
  simple: 10,
  moderate: 25,
  complex: 50,
};

export async function reviewSubmission(
  submissionId: string,
  status: "approved" | "partial" | "rejected",
  pointsAwarded: number,
  parentNote: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sessão expirada." };
  }

  const { error } = await supabase.rpc("review_submission", {
    p_submission_id: submissionId,
    p_status: status,
    p_points_awarded: pointsAwarded,
    p_parent_note: parentNote,
  });

  if (error) {
    return { error: error.message || "Erro ao revisar submissão." };
  }

  revalidatePath("/admin");
  revalidatePath("/app");
  return { success: true };
}

export async function createTask(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sessão expirada." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const complexity = String(formData.get("complexity") ?? "simple") as TaskComplexity;

  if (!title) {
    return { error: "Informe o título da tarefa." };
  }

  const points = COMPLEXITY_POINTS[complexity] ?? 10;

  const { error } = await supabase.from("tasks").insert({
    title,
    description: description || null,
    complexity,
    points,
    is_active: true,
    created_by: user.id,
  });

  if (error) {
    return { error: "Não foi possível cadastrar a tarefa." };
  }

  revalidatePath("/admin");
  revalidatePath("/app");
  return { success: true };
}

export async function toggleTaskActive(taskId: string, isActive: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sessão expirada." };
  }

  const { error } = await supabase
    .from("tasks")
    .update({ is_active: isActive })
    .eq("id", taskId);

  if (error) {
    return { error: "Não foi possível atualizar o status da tarefa." };
  }

  revalidatePath("/admin");
  revalidatePath("/app");
  return { success: true };
}
