"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import type { Role } from "@/types/database";

const inviteSchema = z.object({
  email: z.string().trim().email("E-mail inválido."),
  full_name: z.string().trim().min(1, "Informe o nome."),
  role: z.enum(["admin", "sales"]),
});

export async function inviteEmployee(_prevState: unknown, formData: FormData) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return { error: "Apenas administradores podem convidar funcionários." };
  }

  const parsed = inviteSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Configuração ausente." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data, error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
    data: { full_name: parsed.data.full_name },
    redirectTo: `${siteUrl}/auth/confirm?next=/definir-senha`,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Não foi possível enviar o convite." };
  }

  if (parsed.data.role === "admin") {
    await admin.from("profiles").update({ role: "admin" }).eq("id", data.user.id);
  }

  revalidatePath("/time");
  return { success: true };
}

export async function updateEmployeeRole(userId: string, role: Role) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return { error: "Apenas administradores podem alterar cargos." };
  }
  if (userId === profile.id) {
    return { error: "Você não pode alterar seu próprio cargo." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) {
    return { error: "Não foi possível atualizar o cargo." };
  }

  revalidatePath("/time");
  return { success: true };
}

export async function toggleEmployeeActive(userId: string, active: boolean) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return { error: "Apenas administradores podem fazer isso." };
  }
  if (userId === profile.id) {
    return { error: "Você não pode desativar sua própria conta." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ active }).eq("id", userId);
  if (error) {
    return { error: "Não foi possível atualizar o status." };
  }

  revalidatePath("/time");
  return { success: true };
}
