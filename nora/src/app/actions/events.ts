"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createEvent } from "@/lib/nora/actions";

export async function createEventAction(_prevState: unknown, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const location = String(formData.get("location") ?? "").trim();

  if (!title || !date || !time) {
    return { error: "Preencha título, data e horário." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sessão expirada." };

  try {
    await createEvent(supabase, user.id, {
      title,
      starts_at: new Date(`${date}T${time}`).toISOString(),
      location: location || null,
      source: "manual",
    });
  } catch {
    return { error: "Não consegui criar o compromisso." };
  }

  revalidatePath("/agenda");
  revalidatePath("/hoje");
  return { error: null };
}
