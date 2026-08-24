"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { updateLeadStage } from "@/app/actions/leads";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEAD_STAGES, type Lead, type LeadStage } from "@/types/database";
import { formatCurrency } from "@/lib/format";

export function KanbanBoard({ leads, showOwner }: { leads: Lead[]; showOwner: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-3 overflow-x-auto pb-2 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-[260px]">
      {LEAD_STAGES.map((stage) => {
        const stageLeads = leads.filter((l) => l.stage === stage.value);
        return (
          <div key={stage.value} className="flex min-w-0 flex-col gap-2 lg:min-w-[260px]">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-medium">{stage.label}</h3>
              <span className="text-xs text-muted-foreground">{stageLeads.length}</span>
            </div>
            <div className="flex flex-col gap-2">
              {stageLeads.map((lead) => (
                <LeadCard key={lead.id} lead={lead} showOwner={showOwner} />
              ))}
              {stageLeads.length === 0 && (
                <p className="rounded-md border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                  Nenhum lead
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LeadCard({ lead, showOwner }: { lead: Lead; showOwner: boolean }) {
  const [pending, startTransition] = useTransition();
  const [stage, setStage] = useState<LeadStage>(lead.stage);

  function onStageChange(value: string) {
    const nextStage = value as LeadStage;
    setStage(nextStage);
    startTransition(async () => {
      const result = await updateLeadStage(lead.id, nextStage);
      if (result?.error) {
        toast.error(result.error);
        setStage(lead.stage);
      }
    });
  }

  return (
    <Card className="gap-2 py-3">
      <div className="px-3">
        <Link href={`/leads/${lead.id}`} className="text-sm font-medium hover:underline">
          {lead.clinic_name}
        </Link>
        {lead.city && (
          <p className="text-xs text-muted-foreground">
            {lead.city}
            {lead.state ? `/${lead.state}` : ""}
          </p>
        )}
        {showOwner && lead.owner && (
          <p className="mt-1 text-xs text-muted-foreground">{lead.owner.full_name ?? lead.owner.email}</p>
        )}
        {lead.estimated_value != null && (
          <p className="mt-1 text-xs font-medium">{formatCurrency(lead.estimated_value)}</p>
        )}
      </div>
      <div className="px-3">
        <Select value={stage} onValueChange={onStageChange} disabled={pending}>
          <SelectTrigger className="h-7 w-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAD_STAGES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
}
