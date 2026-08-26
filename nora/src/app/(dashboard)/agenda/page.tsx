import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { NewEventForm } from "@/components/agenda/new-event-form";
import type { Event } from "@/types/database";

export default async function AgendaPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(50);

  const events = (data ?? []) as Event[];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Agenda</h1>
        <p className="text-muted-foreground">
          Próximos compromissos. Você também pode criar pelo chat: “Tenho dentista sexta às 15h”.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Novo compromisso
          </CardTitle>
        </CardHeader>
        <CardContent>
          <NewEventForm />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col divide-y divide-border pt-6">
          {events.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum compromisso futuro.</p>
          )}
          {events.map((event) => (
            <div key={event.id} className="flex items-center justify-between py-3 text-sm first:pt-0">
              <div>
                <p className="font-medium">{event.title}</p>
                {event.location && (
                  <p className="text-xs text-muted-foreground">{event.location}</p>
                )}
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {formatDateTime(event.starts_at)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
