# NORA — MVP

"Você fala. A NORA organiza." Sistema operacional da vida pessoal: agenda,
tarefas, lembretes e financeiro simples, organizados por conversa com IA.

Ver o blueprint completo (modelo de dados, arquitetura, decisões) e a visão
de produto nos artifacts publicados durante o planejamento desta sessão.

## Stack

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind CSS v4
- Componentes shadcn/ui (Radix + CVA), mesmo padrão do CRM Veliora
- Supabase (Postgres + Auth) — **projeto próprio**, separado do CRM e do
  Veliora de produção
- Anthropic Claude (`claude-opus-5`) com tool-calling para o chat

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Copie `.env.example` para `.env.local` e
preencha:

- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — do projeto
  Supabase da NORA (crie um dedicado; não reaproveite o do CRM).
- `ANTHROPIC_API_KEY` — chave da API da Anthropic, usada pela rota
  `/api/chat`.

## Banco de dados

Aplique a migration em `supabase/migrations/0001_init.sql` no projeto
Supabase da NORA — via `supabase db push` (CLI) ou colando no SQL Editor do
dashboard. Ela cria as 9 tabelas do MVP (`profiles`, `messages`, `events`,
`tasks`, `transactions`, `recurring_bills`, `reminders`, `memory_facts`,
`daily_briefings`), todas com RLS por `user_id = auth.uid()`, mais o trigger
que cria o perfil automaticamente no signup.

**Confirmação de e-mail:** para testar o fluxo de signup sem configurar SMTP,
desative "Confirm email" em Authentication → Providers → Email no dashboard
do projeto (ou configure um provedor de e-mail antes de ir pra produção).

## O que já está implementado (MVP)

- Auth (login/signup) + onboarding conversacional (nome, objetivos, se
  controla despesas) — grava em `profiles`.
- Dashboard "Meu Dia": agenda de hoje, tarefas pendentes, resumo financeiro,
  com uma frase de leitura automática do dia.
- Agenda, Tarefas e Financeiro: cada um com formulário rápido de criação
  manual + listagem.
- Chat da NORA (botão flutuante, sempre acessível) com loop de tool-calling
  contra a Claude API — ferramentas: `create_event`, `create_task`,
  `log_transaction`, `create_reminder`, `query_agenda`, `query_tasks`,
  `query_finance`. Campo obrigatório sem valor conhecido vira pergunta, nunca
  um chute.
- PWA básico: `manifest.webmanifest` + service worker (`public/sw.js`) com
  cache do app shell e handler de push. Ícone em `public/icon.svg` é um
  placeholder — trocar por um de verdade antes de lançar.

## O que falta para além do MVP (fase 2, conforme o blueprint)

- Job agendado (Supabase Edge Function / Vercel Cron) que gera o
  `daily_briefing` matinal/noturno de verdade via LLM e dispara push —
  hoje o dashboard só calcula um insight determinístico local.
- Metas, notas com busca semântica, replanejamento automático de rotina.
- Página "Memória da NORA" para visualizar/editar/apagar `memory_facts` (a
  ferramenta de chat já grava fatos, falta a tela).
- Notificação por e-mail/Telegram/WhatsApp além do push.
- Ícones PNG de verdade para o manifest (hoje é um SVG placeholder) e chaves
  VAPID para push de verdade.

## Deploy

Mesmo caminho do CRM: qualquer host Node (Vercel é o mais simples). Configure
as variáveis de `.env.example` no provedor de deploy.
