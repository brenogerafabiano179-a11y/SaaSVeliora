"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Trash2 } from "lucide-react";
import { updateLead, deleteLead, updateLeadStage } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { LeadFormFields } from "@/components/leads/lead-form-fields";
import { ActivityTimeline } from "@/components/leads/activity-timeline";
import { LEAD_STAGES } from "@/types/database";
import type { Lead, LeadActivity, LeadStage, Profile } from "@/types/database";
import { formatDateTime } from "@/lib/format";

export function LeadDetail({
  lead,
  activities,
  teamProfiles,
  currentProfile,
}: {
  lead: Lead;
  activities: LeadActivity[];
  teamProfiles: Profile[];
  currentProfile: Profile;
}) {
  const isAdmin = currentProfile.role === "admin";
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    updateLead.bind(null, lead.id),
    undefined,
  );
  const [stage, setStage] = useState<LeadStage>(lead.stage);
  const [stagePending, startStageTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDeleteTransition] = useTransition();

  function onStageChange(value: string) {
    const nextStage = value as LeadStage;
    setStage(nextStage);
    startStageTransition(async () => {
      const result = await updateLeadStage(lead.id, nextStage);
      if (result?.error) {
        toast.error(result.error);
        setStage(lead.stage);
      } else {
        toast.success("Estágio atualizado.");
      }
    });
  }

  function onDelete() {
    startDeleteTransition(async () => {
      const result = await deleteLead(lead.id);
      if (result?.error) {
        toast.error(result.error);
      }
    });
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push("/leads")}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar
        </button>
        <Button variant="outline" size="sm" onClick={() => setConfirmDelete(true)}>
          <Trash2 />
          Excluir
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">{lead.clinic_name}</h1>
          <p className="text-sm text-muted-foreground">
            Responsável: {lead.owner?.full_name ?? lead.owner?.email ?? "—"} · Criado em{" "}
            {formatDateTime(lead.created_at)}
          </p>
        </div>
        <Select value={stage} onValueChange={onStageChange} disabled={stagePending}>
          <SelectTrigger className="w-56">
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

      <Card>
        <CardHeader>
          <CardTitle>Dados do lead</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <LeadFormFields lead={lead} teamProfiles={teamProfiles} isAdmin={isAdmin} />
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <div>
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando…" : "Salvar alterações"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Atividades</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityTimeline leadId={lead.id} activities={activities} />
        </CardContent>
      </Card>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir lead?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Essa ação é permanente e vai remover {lead.clinic_name} e todo o histórico de
            atividades.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={onDelete} disabled={deleting}>
              {deleting ? "Excluindo…" : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
