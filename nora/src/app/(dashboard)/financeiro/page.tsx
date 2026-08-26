import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { NewTransactionForm } from "@/components/finance/new-transaction-form";
import type { Transaction, RecurringBill } from "@/types/database";

export default async function FinanceiroPage() {
  const supabase = await createClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [transactionsRes, billsRes] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .gte("occurred_at", monthStart)
      .order("occurred_at", { ascending: false })
      .limit(100),
    supabase
      .from("recurring_bills")
      .select("*")
      .eq("active", true)
      .order("due_day", { ascending: true }),
  ]);

  const transactions = (transactionsRes.data ?? []) as Transaction[];
  const bills = (billsRes.data ?? []) as RecurringBill[];

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Financeiro</h1>
        <p className="text-muted-foreground">
          Ou registre pelo chat: “Gastei 45 reais no almoço”.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Este mês
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <span>Receitas</span>
              <span className="font-mono text-success">{formatCurrency(totalIncome)}</span>
            </div>
            <div className="flex justify-between">
              <span>Despesas</span>
              <span className="font-mono text-destructive">{formatCurrency(totalExpense)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Contas recorrentes
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5 text-sm">
            {bills.length === 0 && (
              <p className="text-muted-foreground">Nenhuma conta cadastrada.</p>
            )}
            {bills.map((bill) => (
              <div key={bill.id} className="flex justify-between">
                <span>
                  {bill.name} <Badge variant="outline">dia {bill.due_day}</Badge>
                </span>
                <span className="font-mono">{formatCurrency(bill.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Nova transação
          </CardTitle>
        </CardHeader>
        <CardContent>
          <NewTransactionForm />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col divide-y divide-border pt-6">
          {transactions.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma transação este mês.</p>
          )}
          {transactions.map((t) => (
            <div key={t.id} className="flex items-center justify-between py-2.5 text-sm first:pt-0">
              <div>
                <p className="font-medium capitalize">{t.category}</p>
                {t.description && (
                  <p className="text-xs text-muted-foreground">{t.description}</p>
                )}
              </div>
              <div className="text-right">
                <p className={`font-mono ${t.type === "expense" ? "text-destructive" : "text-success"}`}>
                  {t.type === "expense" ? "-" : "+"}
                  {formatCurrency(Number(t.amount))}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(t.occurred_at)}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
