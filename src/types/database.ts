export type Role = "admin" | "sales";

export type LeadStage =
  | "novo_lead"
  | "contato_realizado"
  | "qualificado"
  | "proposta_enviada"
  | "negociacao"
  | "fechado_ganho"
  | "fechado_perdido";

export type ActivityType =
  | "nota"
  | "ligacao"
  | "whatsapp"
  | "email"
  | "reuniao"
  | "mudanca_estagio"
  | "tarefa";

export const LEAD_STAGES: { value: LeadStage; label: string }[] = [
  { value: "novo_lead", label: "Novo lead" },
  { value: "contato_realizado", label: "Contato realizado" },
  { value: "qualificado", label: "Qualificado" },
  { value: "proposta_enviada", label: "Proposta enviada" },
  { value: "negociacao", label: "Negociação" },
  { value: "fechado_ganho", label: "Fechado (ganho)" },
  { value: "fechado_perdido", label: "Fechado (perdido)" },
];

export const ACTIVITY_TYPES: { value: ActivityType; label: string }[] = [
  { value: "nota", label: "Nota" },
  { value: "ligacao", label: "Ligação" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "E-mail" },
  { value: "reuniao", label: "Reunião" },
  { value: "tarefa", label: "Tarefa" },
];

// Inclui "mudanca_estagio" (gerado automaticamente, não selecionável no formulário)
// para exibir o rótulo certo na timeline em vez do valor cru do enum.
export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  nota: "Nota",
  ligacao: "Ligação",
  whatsapp: "WhatsApp",
  email: "E-mail",
  reuniao: "Reunião",
  tarefa: "Tarefa",
  mudanca_estagio: "Mudança de estágio",
};

export const LEAD_SOURCES = [
  "Indicação",
  "Instagram",
  "Google",
  "Cold call",
  "Cold e-mail",
  "Evento/Feira",
  "Site",
  "Outro",
];

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  active: boolean;
  created_at: string;
}

export interface Lead {
  id: string;
  clinic_name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  instagram: string | null;
  website: string | null;
  source: string | null;
  stage: LeadStage;
  lost_reason: string | null;
  estimated_value: number | null;
  notes: string | null;
  owner_id: string;
  created_by: string;
  next_follow_up_at: string | null;
  last_contact_at: string | null;
  created_at: string;
  updated_at: string;
  owner?: Profile;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  author_id: string;
  activity_type: ActivityType;
  content: string;
  created_at: string;
  author?: Profile;
}
