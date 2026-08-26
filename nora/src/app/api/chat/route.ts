import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { NORA_TOOLS } from "@/lib/nora/tools";
import {
  createEvent,
  createTask,
  createReminder,
  logTransaction,
  queryAgenda,
  queryTasks,
  queryFinance,
} from "@/lib/nora/actions";
import type { SupabaseClient } from "@supabase/supabase-js";

const client = new Anthropic();
const MODEL = "claude-opus-5";
const HISTORY_LIMIT = 20;

async function executeTool(
  supabase: SupabaseClient,
  userId: string,
  name: string,
  input: Record<string, unknown>,
) {
  switch (name) {
    case "create_event": {
      const event = await createEvent(supabase, userId, {
        title: String(input.title),
        starts_at: String(input.starts_at),
        ends_at: (input.ends_at as string) ?? null,
        location: (input.location as string) ?? null,
        notes: (input.notes as string) ?? null,
        source: "chat",
      });
      return { created: true, event };
    }
    case "create_task": {
      const task = await createTask(supabase, userId, {
        title: String(input.title),
        priority: (input.priority as "low" | "medium" | "high") ?? "medium",
        due_at: (input.due_at as string) ?? null,
        category: (input.category as string) ?? null,
        source: "chat",
      });
      return { created: true, task };
    }
    case "log_transaction": {
      const transaction = await logTransaction(supabase, userId, {
        type: input.type as "expense" | "income",
        amount: Number(input.amount),
        category: (input.category as string) ?? "outros",
        description: (input.description as string) ?? null,
        source: "chat",
      });
      return { created: true, transaction };
    }
    case "create_reminder": {
      const reminder = await createReminder(supabase, userId, {
        message: String(input.message),
        remind_at: String(input.remind_at),
      });
      return { created: true, reminder };
    }
    case "query_agenda": {
      const events = await queryAgenda(supabase, userId, String(input.from), String(input.to));
      return { events };
    }
    case "query_tasks": {
      const tasks = await queryTasks(
        supabase,
        userId,
        input.status as "pending" | "done" | "postponed" | undefined,
      );
      return { tasks };
    }
    case "query_finance": {
      const transactions = await queryFinance(
        supabase,
        userId,
        String(input.from),
        String(input.to),
      );
      return { transactions };
    }
    default:
      return { error: `Ferramenta desconhecida: ${name}` };
  }
}

export async function POST(request: Request) {
  const { message } = (await request.json()) as { message?: string };
  if (!message?.trim()) {
    return NextResponse.json({ error: "Mensagem vazia." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, timezone")
    .eq("id", user.id)
    .single();

  const { data: history } = await supabase
    .from("messages")
    .select("role, content")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(HISTORY_LIMIT);

  const timezone = profile?.timezone ?? "America/Sao_Paulo";
  const nowInTz = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date());

  const system = [
    `Você é a NORA, uma central pessoal que organiza agenda, tarefas, lembretes e finanças por conversa.`,
    `Responda sempre em português do Brasil, em tom direto e prestativo, como uma secretária competente — sem emojis em excesso.`,
    `Data e hora atuais para ${profile?.display_name ?? "o usuário"} (fuso ${timezone}): ${nowInTz}. Use isso para resolver datas relativas ("sexta", "amanhã", "daqui a 20 dias").`,
    `Nunca invente um valor obrigatório (data, horário, valor em dinheiro) que o usuário não informou — pergunte antes de chamar a ferramenta.`,
    `Depois de executar uma ação, confirme em uma frase curta o que foi feito.`,
  ].join("\n");

  const messages: Anthropic.MessageParam[] = [
    ...(history ?? [])
      .reverse()
      .map((m): Anthropic.MessageParam => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  let finalText = "";
  const toolCallsLog: unknown[] = [];

  for (let iteration = 0; iteration < 6; iteration++) {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system,
      tools: NORA_TOOLS,
      messages,
    });

    if (response.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: response.content });
      continue;
    }

    const toolUseBlocks = response.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
    );
    const textBlocks = response.content.filter(
      (b): b is Anthropic.TextBlock => b.type === "text",
    );
    finalText = textBlocks.map((b) => b.text).join("\n") || finalText;

    if (toolUseBlocks.length === 0) break;

    messages.push({ role: "assistant", content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const toolUse of toolUseBlocks) {
      toolCallsLog.push({ name: toolUse.name, input: toolUse.input });
      try {
        const result = await executeTool(
          supabase,
          user.id,
          toolUse.name,
          toolUse.input as Record<string, unknown>,
        );
        toolResults.push({
          type: "tool_result",
          tool_use_id: toolUse.id,
          content: JSON.stringify(result),
        });
      } catch (err) {
        toolResults.push({
          type: "tool_result",
          tool_use_id: toolUse.id,
          content: err instanceof Error ? err.message : "Erro ao executar a ação.",
          is_error: true,
        });
      }
    }

    messages.push({ role: "user", content: toolResults });

    if (response.stop_reason === "end_turn") break;
  }

  await supabase.from("messages").insert([
    { user_id: user.id, role: "user", content: message },
    {
      user_id: user.id,
      role: "assistant",
      content: finalText || "Feito.",
      tool_calls: toolCallsLog,
    },
  ]);

  return NextResponse.json({ reply: finalText || "Feito." });
}
