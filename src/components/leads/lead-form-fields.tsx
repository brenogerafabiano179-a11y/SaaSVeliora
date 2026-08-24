import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LEAD_SOURCES, type Lead, type Profile } from "@/types/database";

export function LeadFormFields({
  lead,
  teamProfiles,
  isAdmin,
}: {
  lead?: Lead;
  teamProfiles: Profile[];
  isAdmin: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="clinic_name">Nome da clínica *</Label>
        <Input id="clinic_name" name="clinic_name" defaultValue={lead?.clinic_name} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="contact_name">Contato (responsável)</Label>
        <Input id="contact_name" name="contact_name" defaultValue={lead?.contact_name ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="phone">Telefone / WhatsApp</Label>
        <Input id="phone" name="phone" defaultValue={lead?.phone ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" defaultValue={lead?.email ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="instagram">Instagram</Label>
        <Input id="instagram" name="instagram" defaultValue={lead?.instagram ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="city">Cidade</Label>
        <Input id="city" name="city" defaultValue={lead?.city ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="state">UF</Label>
        <Input id="state" name="state" maxLength={2} defaultValue={lead?.state ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="website">Site</Label>
        <Input id="website" name="website" defaultValue={lead?.website ?? ""} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="source">Origem</Label>
        <Select name="source" defaultValue={lead?.source ?? undefined}>
          <SelectTrigger id="source">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {LEAD_SOURCES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="estimated_value">Valor estimado (R$)</Label>
        <Input
          id="estimated_value"
          name="estimated_value"
          type="number"
          step="0.01"
          min="0"
          defaultValue={lead?.estimated_value ?? ""}
        />
      </div>

      {isAdmin && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="owner_id">Vendedor responsável</Label>
          <Select name="owner_id" defaultValue={lead?.owner_id}>
            <SelectTrigger id="owner_id">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {teamProfiles.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.full_name ?? p.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="notes">Observações</Label>
        <Textarea id="notes" name="notes" rows={3} defaultValue={lead?.notes ?? ""} />
      </div>
    </div>
  );
}
