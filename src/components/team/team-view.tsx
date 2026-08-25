"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { updateEmployeeRole, toggleEmployeeActive, deleteEmployee } from "@/app/actions/team";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { CreateEmployeeDialog } from "@/components/team/create-employee-dialog";
import { ResetPasswordDialog } from "@/components/team/reset-password-dialog";
import type { Profile, Role } from "@/types/database";

export function TeamView({
  members,
  currentProfileId,
}: {
  members: Profile[];
  currentProfileId: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Time</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie quem tem acesso ao CRM e o cargo de cada pessoa.
          </p>
        </div>
        <CreateEmployeeDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Membros ({members.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-border">
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isSelf={member.id === currentProfileId}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function MemberRow({ member, isSelf }: { member: Profile; isSelf: boolean }) {
  const [role, setRole] = useState<Role>(member.role);
  const [active, setActive] = useState(member.active);
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDeleteTransition] = useTransition();

  function onRoleChange(value: string) {
    const nextRole = value as Role;
    setRole(nextRole);
    startTransition(async () => {
      const result = await updateEmployeeRole(member.id, nextRole);
      if (result?.error) {
        toast.error(result.error);
        setRole(member.role);
      } else {
        toast.success("Cargo atualizado.");
      }
    });
  }

  function onToggleActive() {
    const next = !active;
    setActive(next);
    startTransition(async () => {
      const result = await toggleEmployeeActive(member.id, next);
      if (result?.error) {
        toast.error(result.error);
        setActive(!next);
      } else {
        toast.success(next ? "Conta reativada." : "Conta desativada.");
      }
    });
  }

  function onDelete() {
    startDeleteTransition(async () => {
      const result = await deleteEmployee(member.id);
      if (result?.error) {
        toast.error(result.error);
        setConfirmDelete(false);
      } else {
        toast.success("Funcionário excluído.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">
          {member.full_name ?? member.email}
          {isSelf && <span className="ml-2 text-xs text-muted-foreground">(você)</span>}
        </p>
        <p className="text-xs text-muted-foreground">{member.email}</p>
      </div>
      <div className="flex items-center gap-2">
        {!active && <Badge variant="destructive">Desativado</Badge>}
        <Select value={role} onValueChange={onRoleChange} disabled={isSelf || pending}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sales">Comercial</SelectItem>
            <SelectItem value="admin">Administrador</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          disabled={isSelf || pending}
          onClick={onToggleActive}
        >
          {active ? "Desativar" : "Reativar"}
        </Button>
        {!isSelf && <ResetPasswordDialog userId={member.id} memberName={member.full_name ?? member.email} />}
        <Button
          variant="outline"
          size="sm"
          disabled={isSelf}
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 />
          Excluir
        </Button>
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir {member.full_name ?? member.email}?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Essa ação é permanente e remove o acesso dessa pessoa ao CRM. Se ela ainda for
            responsável por algum lead, reatribua antes — a exclusão será bloqueada nesse caso.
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
