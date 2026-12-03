"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notifyAdmins } from "@/lib/push";

export async function updateAvatar(avatarId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sessão expirada. Faça login novamente." };
  }

  const { error } = await supabase.rpc("update_my_avatar", {
    p_avatar_id: avatarId,
  });

  if (error) {
    return { error: "Não foi possível atualizar o avatar." };
  }

  revalidatePath("/app");
  return { success: true };
}

export async function submitTaskProof(taskId: string, photoPath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sessão expirada. Faça login novamente." };
  }

  const { error } = await supabase.from("task_submissions").insert({
    task_id: taskId,
    child_id: user.id,
    status: "pending_review",
    photo_path: photoPath,
    points_awarded: 0,
  });

  if (error) {
    return { error: "Não foi possível registrar a entrega da tarefa." };
  }

  const [{ data: profile }, { data: task }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .single(),
    supabase.from("tasks").select("title").eq("id", taskId).single(),
  ]);

  await notifyAdmins({
    title: "Nova tarefa para revisar!",
    body: `${profile?.display_name ?? "Sua filha"} enviou "${task?.title ?? "uma tarefa"}" com foto.`,
    url: "/admin",
  }).catch(() => {});

  revalidatePath("/app");
  revalidatePath("/admin");
  return { success: true };
}
