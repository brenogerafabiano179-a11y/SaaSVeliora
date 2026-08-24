import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StageBadge } from "@/components/stage-badge";
import { LEAD_STAGES, type Lead } from "@/types/database";
import { formatCurrency } from "@/lib/format";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const isAdmin = profile.role === "admin";

  const { data } = await supabase
    .from("leads")
    .select("*, owner:profiles!leads_owner_id_fkey(id, full_name, email)");
  const leads = (data as Lead[]) ?? [];

  const open = leads.filter((l) => !l.stage.startsWith("fechado_"));
  const won = leads.filter((l) => l.stage === "fechado_ganho");
  const lost = leads.filter((l) => l.stage === "fechado_perdido");
  const wonValue = won.reduce((sum, l) => sum + (l.estimated_value ?? 0), 0);
  const pipelineValue = open.reduce((sum, l) => sum + (l.estimated_value ?? 0), 0);
  const winRate = won.length + lost.length ? Math.round((won.length / (won.length + lost.length)) * 100) : 0;

  const byRep = new Map<string, { name: string; count: number }>();
  for (const lead of leads) {
    const key = lead.owner_id;
    const name = lead.owner?.full_name ?? lead.owner?.email ?? "—";
    const entry = byRep.get(key) ?? { name, count: 0 };
    entry.count += 1;
    byRep.set(key, entry);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Visão geral</h1>
        <p className="text-sm text-muted-foreground">
          {isAdmin ? "Panorama de todo o time comercial." : "Seu panorama de prospecção."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Leads em aberto" value={String(open.length)} />
        <StatCard label="Pipeline em aberto" value={formatCurrency(pipelineValue)} />
        <StatCard label="Fechados (ganho)" value={String(won.length)} />
        <StatCard label="Taxa de conversão" value={`${winRate}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Valor fechado</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">{formatCurrency(wonValue)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Por estágio</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {LEAD_STAGES.map((stage) => (
            <div
              key={stage.value}
              className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm"
            >
              <StageBadge stage={stage.value} />
              <span className="font-medium">
                {leads.filter((l) => l.stage === stage.value).length}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Por vendedor</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {[...byRep.values()]
              .sort((a, b) => b.count - a.count)
              .map((rep) => (
                <div key={rep.name} className="flex items-center justify-between text-sm">
                  <span>{rep.name}</span>
                  <span className="font-medium">{rep.count} leads</span>
                </div>
              ))}
            {byRep.size === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum lead cadastrado ainda.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="py-4">
      <CardContent className="px-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
