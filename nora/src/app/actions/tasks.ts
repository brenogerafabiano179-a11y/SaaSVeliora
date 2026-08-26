"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createTask, setTaskStatus } from "@/lib/nora/actions";
import type { Priority } from "@/types/database";

export async function createTaskAction(_prevState: unknown, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const priority = String(formData.get("priority") ?? "medium") as Priority;
  const dueDate = String(formData.get("due_date") ?? "");

  if (!title) {
    return { error: "Dê um título pra tarefa." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada." };

  try {
    await createTask(supabase, user.id, {
      title,
      priority,
      due_at: dueDate ? new Date(dueDate).toISOString() : null,
      source: "manual",
    });
  } catch {
    return { error: "Não consegui criar a tarefa." };
  }

  revalidatePath("/tarefas");
  revalidatePath("/hoje");
  return { error: null };
}

export async function toggleTaskAction(taskId: string, done: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await setTaskStatus(supabase, user.id, taskId, done ? "done" : "pending");
  revalidatePath("/tarefas");
  revalidatePath("/hoje");
}
