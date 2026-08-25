"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import { LEAD_STAGES, type ActivityType, type LeadStage } from "@/types/database";

const leadSchema = z.object({
  clinic_name: z.string().trim().min(1, "Informe o nome da clínica."),
  contact_name: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z.string().trim().email("E-mail inválido.").optional().or(z.literal("")),
  city: z.string().trim().optional(),
  state: z.string().trim().max(2).optional(),
  instagram: z.string().trim().optional(),
  website: z.string().trim().optional(),
  source: z.string().trim().optional(),
  stage: z.string().optional(),
  estimated_value: z.string().optional(),
  notes: z.string().trim().optional(),
  owner_id: z.string().uuid().optional(),
});

function emptyToNull(value: FormDataEntryValue | null) {
  const str = String(value ?? "").trim();
  return str.length ? str : null;
}

export async function createLead(_prevState: unknown, formData: FormData) {
  const profile = await getCurrentProfile();
  const raw = Object.fromEntries(formData.entries());
  const parsed = leadSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const supabase = await createClient();
  const ownerId =
    profile.role === "admin" && parsed.data.owner_id ? parsed.data.owner_id : profile.id;

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      clinic_name: parsed.data.clinic_name,
      contact_name: emptyToNull(formData.get("contact_name")),
      phone: emptyToNull(formData.get("phone")),
      email: emptyToNull(formData.get("email")),
      city: emptyToNull(formData.get("city")),
      state: emptyToNull(formData.get("state")),
      instagram: emptyToNull(formData.get("instagram")),
      website: emptyToNull(formData.get("website")),
      source: emptyToNull(formData.get("source")),
      notes: emptyToNull(formData.get("notes")),
      estimated_value: formData.get("estimated_value")
        ? Number(formData.get("estimated_value"))
        : null,
      owner_id: ownerId,
    })
    .select("id")
    .single();

  if (error || !lead) {
    return { error: "Não foi possível criar o lead." };
  }

  revalidatePath("/leads");
  redirect(`/leads/${lead.id}`);
}

export async function updateLead(leadId: string, _prevState: unknown, formData: FormData) {
  const parsed = leadSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const update: Record<string, unknown> = {
    clinic_name: parsed.data.clinic_name,
    contact_name: emptyToNull(formData.get("contact_name")),
    phone: emptyToNull(formData.get("phone")),
    email: emptyToNull(formData.get("email")),
    city: emptyToNull(formData.get("city")),
    state: emptyToNull(formData.get("state")),
    instagram: emptyToNull(formData.get("instagram")),
    website: emptyToNull(formData.get("website")),
    source: emptyToNull(formData.get("source")),
    notes: emptyToNull(formData.get("notes")),
    estimated_value: formData.get("estimated_value")
      ? Number(formData.get("estimated_value"))
      : null,
  };

  if (profile.role === "admin" && parsed.data.owner_id) {
    update.owner_id = parsed.data.owner_id;
  }

  const { data, error } = await supabase.from("leads").update(update).eq("id", leadId).select("id");

  if (error) {
    return { error: "Não foi possível salvar as alterações." };
  }
  if (!data || data.length === 0) {
    return {
      error: "Esse lead não é mais seu (pode ter sido reatribuído). Atualize a página.",
    };
  }

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  return { success: true };
}

export async function deleteLead(leadId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("leads").delete().eq("id", leadId).select("id");
  if (error) {
    return { error: "Não foi possível excluir o lead." };
  }
  if (!data || data.length === 0) {
    return {
      error: "Esse lead não é mais seu (pode ter sido reatribuído). Atualize a página.",
    };
  }
  revalidatePath("/leads");
  redirect("/leads");
}

export async function updateLeadStage(leadId: string, stage: LeadStage, lostReason?: string) {
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const update: Record<string, unknown> = { stage, last_contact_at: new Date().toISOString() };
  if (stage === "fechado_perdido") {
    update.lost_reason = lostReason ?? null;
  }

  const { data, error } = await supabase.from("leads").update(update).eq("id", leadId).select("id");
  if (error) {
    return { error: "Não foi possível atualizar o estágio." };
  }
  if (!data || data.length === 0) {
    return {
      error: "Esse lead não é mais seu (pode ter sido reatribuído). Atualize a página.",
    };
  }

  const stageLabel = LEAD_STAGES.find((s) => s.value === stage)?.label ?? stage;
  const { error: activityError } = await supabase.from("lead_activities").insert({
    lead_id: leadId,
    author_id: profile.id,
    activity_type: "mudanca_estagio",
    content: `Estágio alterado para "${stageLabel}".`,
  });
  if (activityError) {
    console.error("Falha ao registrar atividade de mudança de estágio:", activityError);
  }

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  return { success: true };
}

const activitySchema = z.object({
  activity_type: z.string().min(1),
  content: z.string().trim().min(1, "Escreva algo antes de salvar."),
});

export async function addActivity(leadId: string, _prevState: unknown, formData: FormData) {
  const parsed = activitySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { error } = await supabase.from("lead_activities").insert({
    lead_id: leadId,
    author_id: profile.id,
    activity_type: parsed.data.activity_type as ActivityType,
    content: parsed.data.content,
  });

  if (error) {
    return { error: "Não foi possível registrar a atividade." };
  }

  await supabase
    .from("leads")
    .update({ last_contact_at: new Date().toISOString() })
    .eq("id", leadId);

  revalidatePath(`/leads/${leadId}`);
  return { success: true };
}
