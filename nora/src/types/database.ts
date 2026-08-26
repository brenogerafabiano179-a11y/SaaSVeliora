export type Priority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "done" | "postponed";
export type TransactionType = "expense" | "income";
export type ReminderStatus = "pending" | "sent" | "dismissed";
export type EntrySource = "chat" | "manual";

export interface Profile {
  id: string;
  display_name: string | null;
  timezone: string;
  locale: string;
  onboarding_goals: string[];
  tracks_finance: boolean;
  onboarded_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  tool_calls: unknown[];
  created_at: string;
}

export interface Event {
  id: string;
  user_id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  notes: string | null;
  recurrence_rule: string | null;
  reminder_offsets: number[];
  source: EntrySource;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Priority;
  due_at: string | null;
  category: string | null;
  recurrence_rule: string | null;
  status: TaskStatus;
  completed_at: string | null;
  source: EntrySource;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string | null;
  occurred_at: string;
  source: EntrySource;
  created_at: string;
}

export interface RecurringBill {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  due_day: number;
  category: string | null;
  active: boolean;
  last_paid_at: string | null;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  message: string;
  remind_at: string;
  recurrence_rule: string | null;
  status: ReminderStatus;
  created_at: string;
}

export interface MemoryFact {
  id: string;
  user_id: string;
  fact: string;
  category: string | null;
  source_message_id: string | null;
  created_at: string;
  updated_at: string;
}

export const ONBOARDING_GOAL_OPTIONS = [
  "Agenda e compromissos",
  "Tarefas do dia a dia",
  "Finanças pessoais",
  "Estudos",
  "Saúde",
  "Carreira",
] as const;
