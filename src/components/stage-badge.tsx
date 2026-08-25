import { cn } from "@/lib/utils";
import { LEAD_STAGES, type LeadStage } from "@/types/database";

const STAGE_STYLES: Record<LeadStage, string> = {
  novo_lead: "bg-slate-100 text-slate-700 border-slate-200",
  contato_realizado: "bg-blue-50 text-blue-700 border-blue-200",
  qualificado: "bg-violet-50 text-violet-700 border-violet-200",
  proposta_enviada: "bg-amber-50 text-amber-700 border-amber-200",
  negociacao: "bg-orange-50 text-orange-700 border-orange-200",
  fechado_ganho: "bg-emerald-50 text-emerald-700 border-emerald-200",
  fechado_perdido: "bg-rose-50 text-rose-700 border-rose-200",
};

export function StageBadge({ stage }: { stage: LeadStage }) {
  const label = LEAD_STAGES.find((s) => s.value === stage)?.label ?? stage;
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STAGE_STYLES[stage],
      )}
    >
      {label}
    </span>
  );
}
