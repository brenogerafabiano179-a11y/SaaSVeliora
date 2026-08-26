import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NewTaskForm } from "@/components/tasks/new-task-form";
import { TaskItem } from "@/components/tasks/task-item";
import type { Task } from "@/types/database";

export default async function TarefasPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tasks")
    .select("*")
    .order("status", { ascending: true })
    .order("due_at", { ascending: true, nullsFirst: false })
    .limit(100);

  const tasks = (data ?? []) as Task[];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Tarefas</h1>
        <p className="text-muted-foreground">
          Ou peça pelo chat: “Me lembra de responder o cliente amanhã de manhã”.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">Nova tarefa</CardTitle>
        </CardHeader>
        <CardContent>
          <NewTaskForm />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col divide-y divide-border pt-6">
          {tasks.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhuma tarefa ainda.</p>
          )}
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
