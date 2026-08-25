"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import type { Role } from "@/types/database";

const createSchema = z.object({
  email: z.string().trim().email("E-mail inválido."),
  full_name: z.string().trim().min(1, "Informe o nome."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
  role: z.enum(["admin", "sales"]),
});

export async function createEmployee(_prevState: unknown, formData: FormData) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return { error: "Apenas administradores podem criar funcionários." };
  }

  const parsed = createSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Configuração ausente." };
  }

  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name },
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Não foi possível criar o funcionário." };
  }

  if (parsed.data.role === "admin") {
    await admin.from("profiles").update({ role: "admin" }).eq("id", data.user.id);
  }

  revalidatePath("/time");
  return { success: true };
}

export async function resetEmployeePassword(userId: string, newPassword: string) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return { error: "Apenas administradores podem trocar senhas." };
  }
  if (newPassword.length < 8) {
    return { error: "A senha precisa ter pelo menos 8 caracteres." };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Configuração ausente." };
  }

  const { error } = await admin.auth.admin.updateUserById(userId, { password: newPassword });
  if (error) {
    return { error: error.message ?? "Não foi possível trocar a senha." };
  }

  return { success: true };
}

export async function deleteEmployee(userId: string) {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin") {
    return { error: "Apenas administradores podem excluir funcionários." };
  }
  if (userId === profile.id) {
    return { error: "Você não pode excluir sua própria conta." };
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Configuração ausente." };
  }

  const { count } = await admin
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", userId);

  if (count && count > 0) {
    return {
      error: `Esse funcionário ainda é responsável por ${count} lead(s). Reatribua os leads a outra pessoa antes de excluir.`,
    };
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    return { error: error.message ?? "Não foi possível excluir o funcionário." };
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
