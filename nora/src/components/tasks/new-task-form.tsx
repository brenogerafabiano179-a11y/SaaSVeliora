"use client";

import { useActionState, useRef, useEffect } from "react";
import { createTaskAction } from "@/app/actions/tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function NewTaskForm() {
  const [state, formAction, pending] = useActionState(createTaskAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="flex flex-1 min-w-40 flex-col gap-1.5">
        <Label htmlFor="title">Título</Label>
        <Input id="title" name="title" placeholder="Enviar proposta" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="priority">Prioridade</Label>
        <Select name="priority" defaultValue="medium">
          <SelectTrigger id="priority" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Baixa</SelectItem>
            <SelectItem value="medium">Média</SelectItem>
            <SelectItem value="high">Alta</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="due_date">Prazo (opcional)</Label>
        <Input id="due_date" name="due_date" type="date" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Criando…" : "Adicionar"}
      </Button>
      {state?.error && <p className="w-full text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
