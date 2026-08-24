"use client";

import { useActionState, useRef } from "react";
import { addActivity } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTIVITY_TYPES, type LeadActivity } from "@/types/database";
import { formatDateTime } from "@/lib/format";

export function ActivityTimeline({
  leadId,
  activities,
}: {
  leadId: string;
  activities: LeadActivity[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    async (prevState: unknown, formData: FormData) => {
      const result = await addActivity(leadId, prevState, formData);
      if (result?.success) {
        formRef.current?.reset();
      }
      return result;
    },
    undefined,
  );

  return (
    <div className="flex flex-col gap-4">
      <form ref={formRef} action={formAction} className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Select name="activity_type" defaultValue="nota">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTIVITY_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Textarea
          name="content"
          placeholder="Registrar uma ligação, nota, follow-up…"
          rows={2}
          required
        />
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        <div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Salvando…" : "Adicionar"}
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-3">
        {activities.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhuma atividade registrada ainda.</p>
        )}
        {activities.map((activity) => (
          <div key={activity.id} className="rounded-md border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {ACTIVITY_TYPES.find((t) => t.value === activity.activity_type)?.label ??
                  activity.activity_type}
                {" · "}
                {activity.author?.full_name ?? activity.author?.email ?? "—"}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDateTime(activity.created_at)}
              </span>
            </div>
            <p className="mt-1 text-sm whitespace-pre-wrap">{activity.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
