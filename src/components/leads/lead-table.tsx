import Link from "next/link";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { StageBadge } from "@/components/stage-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Lead } from "@/types/database";

export function LeadTable({ leads, showOwner }: { leads: Lead[]; showOwner: boolean }) {
  if (leads.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        Nenhum lead encontrado.
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Clínica</TableHead>
            <TableHead>Contato</TableHead>
            <TableHead>Cidade</TableHead>
            <TableHead>Estágio</TableHead>
            {showOwner && <TableHead>Vendedor</TableHead>}
            <TableHead>Valor estimado</TableHead>
            <TableHead>Criado em</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow key={lead.id}>
              <TableCell>
                <Link href={`/leads/${lead.id}`} className="font-medium hover:underline">
                  {lead.clinic_name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {lead.contact_name ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {lead.city ? `${lead.city}${lead.state ? "/" + lead.state : ""}` : "—"}
              </TableCell>
              <TableCell>
                <StageBadge stage={lead.stage} />
              </TableCell>
              {showOwner && (
                <TableCell className="text-muted-foreground">
                  {lead.owner?.full_name ?? lead.owner?.email ?? "—"}
                </TableCell>
              )}
              <TableCell>
                {lead.estimated_value != null ? formatCurrency(lead.estimated_value) : "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(lead.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
