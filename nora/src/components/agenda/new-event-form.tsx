"use client";

import { useActionState, useRef, useEffect } from "react";
import { createEventAction } from "@/app/actions/events";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NewEventForm() {
  const [state, formAction, pending] = useActionState(createEventAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="flex flex-1 min-w-40 flex-col gap-1.5">
        <Label htmlFor="title">Título</Label>
        <Input id="title" name="title" placeholder="Reunião com cliente" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="date">Data</Label>
        <Input id="date" name="date" type="date" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="time">Horário</Label>
        <Input id="time" name="time" type="time" required />
      </div>
      <div className="flex flex-1 min-w-40 flex-col gap-1.5">
        <Label htmlFor="location">Local (opcional)</Label>
        <Input id="location" name="location" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Criando…" : "Adicionar"}
      </Button>
      {state?.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
