import "server-only";
import type Anthropic from "@anthropic-ai/sdk";

// Ferramentas do chat da NORA. Campo obrigatório sem valor conhecido não deve
// levar a um chute — a descrição instrui a Claude a perguntar antes de chamar.

export const NORA_TOOLS: Anthropic.Tool[] = [
  {
    name: "create_event",
    description:
      "Cria um compromisso na agenda. Só chame depois de saber data e horário exatos — " +
      "se a mensagem do usuário não deixar isso claro, pergunte antes de chamar a ferramenta.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Título curto do compromisso" },
        starts_at: {
          type: "string",
          description: "Data e horário de início em ISO 8601, no fuso do usuário",
        },
        ends_at: { type: "string", description: "Data e horário de término, ISO 8601" },
        location: { type: "string" },
        notes: { type: "string" },
      },
      required: ["title", "starts_at"],
    },
  },
  {
    name: "create_task",
    description: "Cria uma tarefa a ser concluída (não um lembrete pontual).",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        priority: { type: "string", enum: ["low", "medium", "high"] },
        due_at: { type: "string", description: "Prazo em ISO 8601, se houver" },
        category: { type: "string" },
      },
      required: ["title"],
    },
  },
  {
    name: "log_transaction",
    description:
      "Registra uma despesa ou receita. Só chame quando souber o valor exato — " +
      "pergunte se o usuário não informou um número.",
    input_schema: {
      type: "object",
      properties: {
        type: { type: "string", enum: ["expense", "income"] },
        amount: { type: "number", description: "Valor em reais, sempre positivo" },
        category: { type: "string", description: "ex: alimentação, transporte, salário" },
        description: { type: "string" },
      },
      required: ["type", "amount"],
    },
  },
  {
    name: "create_reminder",
    description:
      "Cria um lembrete pontual (diferente de tarefa — é algo a lembrar, não a concluir).",
    input_schema: {
      type: "object",
      properties: {
        message: { type: "string" },
        remind_at: { type: "string", description: "Quando lembrar, ISO 8601" },
      },
      required: ["message", "remind_at"],
    },
  },
  {
    name: "query_agenda",
    description: "Consulta compromissos entre duas datas.",
    input_schema: {
      type: "object",
      properties: {
        from: { type: "string", description: "Início do período, ISO 8601" },
        to: { type: "string", description: "Fim do período, ISO 8601" },
      },
      required: ["from", "to"],
    },
  },
  {
    name: "query_tasks",
    description: "Consulta tarefas, opcionalmente filtradas por status.",
    input_schema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["pending", "done", "postponed"] },
      },
    },
  },
  {
    name: "query_finance",
    description: "Consulta receitas e despesas entre duas datas.",
    input_schema: {
      type: "object",
      properties: {
        from: { type: "string", description: "Início do período, ISO 8601" },
        to: { type: "string", description: "Fim do período, ISO 8601" },
      },
      required: ["from", "to"],
    },
  },
];
