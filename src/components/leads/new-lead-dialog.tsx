"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { createLead } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LeadFormFields } from "@/components/leads/lead-form-fields";
import type { Profile } from "@/types/database";

export function NewLeadDialog({
  teamProfiles,
  isAdmin,
}: {
  teamProfiles: Profile[];
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createLead, undefined);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Novo lead
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nova clínica em prospecção</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4">
          <LeadFormFields teamProfiles={teamProfiles} isAdmin={isAdmin} />
          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando…" : "Criar lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
