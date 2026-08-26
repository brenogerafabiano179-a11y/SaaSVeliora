import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Operações compartilhadas entre os formulários manuais (Server Actions) e as
// ferramentas do chat da NORA (/api/chat) — sempre executadas com o client
// Supabase autenticado como o próprio usuário, então a RLS aplica dos dois lados.

export interface CreateEventInput {
  title: string;
  starts_at: string;
  ends_at?: string | null;
  location?: string | null;
  notes?: string | null;
  recurrence_rule?: string | null;
  reminder_offsets?: number[];
  source?: "chat" | "manual";
}

export async function createEvent(
  supabase: SupabaseClient,
  userId: string,
  input: CreateEventInput,
) {
  const { data, error } = await supabase
    .from("events")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  priority?: "low" | "medium" | "high";
  due_at?: string | null;
  category?: string | null;
  recurrence_rule?: string | null;
  source?: "chat" | "manual";
}

export async function createTask(
  supabase: SupabaseClient,
  userId: string,
  input: CreateTaskInput,
) {
  const { data, error } = await supabase
    .from("tasks")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function setTaskStatus(
  supabase: SupabaseClient,
  userId: string,
  taskId: string,
  status: "pending" | "done" | "postponed",
) {
  const { error } = await supabase
    .from("tasks")
    .update({ status, completed_at: status === "done" ? new Date().toISOString() : null })
    .eq("id", taskId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export interface LogTransactionInput {
  type: "expense" | "income";
  amount: number;
  category?: string;
  description?: string | null;
  occurred_at?: string;
  source?: "chat" | "manual";
}

export async function logTransaction(
  supabase: SupabaseClient,
  userId: string,
  input: LogTransactionInput,
) {
  const { data, error } = await supabase
    .from("transactions")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export interface CreateReminderInput {
  message: string;
  remind_at: string;
  recurrence_rule?: string | null;
}

export async function createReminder(
  supabase: SupabaseClient,
  userId: string,
  input: CreateReminderInput,
) {
  const { data, error } = await supabase
    .from("reminders")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function queryAgenda(
  supabase: SupabaseClient,
  userId: string,
  fromIso: string,
  toIso: string,
) {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("user_id", userId)
    .gte("starts_at", fromIso)
    .lte("starts_at", toIso)
    .order("starts_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function queryTasks(
  supabase: SupabaseClient,
  userId: string,
  status?: "pending" | "done" | "postponed",
) {
  let query = supabase.from("tasks").select("*").eq("user_id", userId);
  if (status) query = query.eq("status", status);
  const { data, error } = await query.order("due_at", { ascending: true, nullsFirst: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function queryFinance(
  supabase: SupabaseClient,
  userId: string,
  fromIso: string,
  toIso: string,
) {
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", userId)
    .gte("occurred_at", fromIso)
    .lte("occurred_at", toIso)
    .order("occurred_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function upsertMemoryFact(
  supabase: SupabaseClient,
  userId: string,
  fact: string,
  category?: string | null,
  sourceMessageId?: string | null,
) {
  const { data, error } = await supabase
    .from("memory_facts")
    .insert({ fact, category, user_id: userId, source_message_id: sourceMessageId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}
