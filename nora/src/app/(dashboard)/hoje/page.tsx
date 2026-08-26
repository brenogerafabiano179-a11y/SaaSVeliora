import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatTime } from "@/lib/format";
import type { Event, Task, Transaction, RecurringBill } from "@/types/database";

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function greeting(hour: number) {
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export default async function HojePage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const now = new Date();
  const todayStart = startOfDay(now).toISOString();
  const todayEnd = endOfDay(now).toISOString();

  const [eventsRes, tasksRes, transactionsRes, billsRes] = await Promise.all([
    supabase
      .from("events")
      .select("*")
      .gte("starts_at", todayStart)
      .lte("starts_at", todayEnd)
      .order("starts_at", { ascending: true }),
    supabase
      .from("tasks")
      .select("*")
      .neq("status", "done")
      .order("due_at", { ascending: true, nullsFirst: false })
      .limit(6),
    supabase
      .from("transactions")
      .select("*")
      .gte("occurred_at", todayStart)
      .lte("occurred_at", todayEnd),
    supabase.from("recurring_bills").select("*").eq("active", true),
  ]);

  const events = (eventsRes.data ?? []) as Event[];
  const tasks = (tasksRes.data ?? []) as Task[];
  const transactions = (transactionsRes.data ?? []) as Transaction[];
  const bills = (billsRes.data ?? []) as RecurringBill[];

  const spentToday = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const dayOfMonth = now.getDate();
  const upcomingBills = bills.filter((b) => {
    const diff = b.due_day - dayOfMonth;
    return diff >= 0 && diff <= 7;
  });
  const upcomingBillsTotal = upcomingBills.reduce((sum, b) => sum + Number(b.amount), 0);

  const pendingCount = tasks.length;
  const eventsCount = events.length;

  let insight = "Tudo tranquilo por aqui — nada urgente pendente hoje.";
  if (eventsCount === 0 && pendingCount > 0) {
    insight = `Sua agenda está livre hoje. Bom momento pra avançar nas ${pendingCount} tarefas pendentes.`;
  } else if (upcomingBills.length > 0) {
    insight = `Você tem ${eventsCount} compromisso(s) e ${pendingCount} tarefa(s) hoje, e ${upcomingBills.length} conta(s) vencendo nos próximos dias.`;
  } else if (eventsCount > 0) {
    insight = `Você tem ${eventsCount} compromisso(s) e ${pendingCount} tarefa(s) pendente(s) hoje.`;
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {greeting(now.getHours())}, {profile.display_name ?? "você"}.
        </h1>
        <p className="text-muted-foreground">Aqui está o que importa hoje.</p>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
        {insight}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Agenda de hoje
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {events.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum compromisso hoje.</p>
            )}
            {events.map((event) => (
              <div key={event.id} className="flex items-center justify-between text-sm">
                <span>{event.title}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatTime(event.starts_at)}
                </span>
              </div>
            ))}
            <Link href="/agenda" className="mt-1 text-xs text-primary hover:underline">
              Ver agenda completa
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Tarefas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {tasks.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhuma tarefa pendente.</p>
            )}
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between text-sm">
                <span>{task.title}</span>
                {task.priority === "high" && (
                  <Badge variant="destructive" className="text-[10px]">
                    alta
                  </Badge>
                )}
              </div>
            ))}
            <Link href="/tarefas" className="mt-1 text-xs text-primary hover:underline">
              Ver todas as tarefas
            </Link>
          </CardContent>
        </Card>

        {profile.tracks_finance && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Financeiro
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span>Gastos hoje</span>
                <span className="font-mono">{formatCurrency(spentToday)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Contas próximas (7 dias)</span>
                <span className="font-mono">{formatCurrency(upcomingBillsTotal)}</span>
              </div>
              <Link href="/financeiro" className="mt-1 text-xs text-primary hover:underline">
                Ver financeiro
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
