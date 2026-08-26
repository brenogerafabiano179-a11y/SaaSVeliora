"use client";

import { useTransition } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { toggleTaskAction } from "@/app/actions/tasks";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { Task } from "@/types/database";

export function TaskItem({ task }: { task: Task }) {
  const [isPending, startTransition] = useTransition();
  const done = task.status === "done";

  return (
    <div className="flex items-center gap-3 py-3 text-sm first:pt-0">
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => toggleTaskAction(task.id, !done))}
        aria-label={done ? "Marcar como pendente" : "Marcar como concluída"}
        className="text-muted-foreground hover:text-primary"
      >
        {done ? <CheckCircle2 className="size-5 text-success" /> : <Circle className="size-5" />}
      </button>
      <div className={cn("flex-1", done && "text-muted-foreground line-through")}>
        {task.title}
      </div>
      {task.due_at && (
        <span className="font-mono text-xs text-muted-foreground">
          {formatDate(task.due_at)}
        </span>
      )}
      {task.priority === "high" && !done && (
        <Badge variant="destructive" className="text-[10px]">
          alta
        </Badge>
      )}
    </div>
  );
}
