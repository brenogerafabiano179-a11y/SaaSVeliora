# CRM Veliora — Prospecção de Clínicas Odontológicas

CRM interno para o time comercial controlar a prospecção de clínicas odontológicas.

- **Admin** (você): enxerga e gerencia todos os leads de todos os vendedores, e gerencia o time.
- **Comercial** (funcionários): enxerga e gerencia só os próprios leads.

Controle de acesso é feito via Row Level Security no Postgres (Supabase) — não depende só do frontend, então é seguro mesmo se alguém chamar a API diretamente.

## Stack

- Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind CSS v4
- Componentes no estilo shadcn/ui (Radix + CVA), montados manualmente
- Supabase (Postgres + Auth) — projeto dedicado, separado do produto principal

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000. As variáveis de ambiente já estão em `.env.local`
(projeto Supabase dedicado a este CRM). Veja `.env.example` para a lista completa.

## Primeiro acesso (virar admin)

Não existe tela pública de cadastro — é assim de propósito, para que só quem
você convidar tenha acesso. **A primeira pessoa a criar conta vira admin
automaticamente** (via trigger no banco). Para o seu primeiro acesso:

1. No Supabase Dashboard do projeto (`ycnmgkvlzyenopfjhkml`) → Authentication → Users → **Add user**, crie sua conta com seu e-mail e uma senha.
2. Faça login em `/login` com essa conta. Como é o primeiro usuário, ela já é criada como `admin`.
3. A partir daí, crie o resto do time pela tela **Time** dentro do CRM.

## Criar funcionários

A tela **Time** (`/time`, só para admins) cria o login do funcionário direto
— você define nome, e-mail, senha e cargo, e a pessoa já entra com essas
credenciais (sem e-mail de convite). Dá também pra trocar a senha de
qualquer um a qualquer momento e excluir contas. Isso usa a API
administrativa do Supabase Auth, então requer a variável
`SUPABASE_SERVICE_ROLE_KEY`:

1. Supabase Dashboard → Project Settings → API → copie a `service_role secret`.
2. Cole em `SUPABASE_SERVICE_ROLE_KEY` no `.env.local` (local) e nas variáveis
   de ambiente do seu provedor de deploy (produção). **Nunca** exponha essa
   chave no client nem faça commit dela.

Sem essa chave configurada, a tela de "novo funcionário" mostra um aviso
claro em vez de falhar silenciosamente. Excluir um funcionário que ainda é
responsável por leads é bloqueado — reatribua os leads a outra pessoa antes.

## Banco de dados (Supabase)

Projeto dedicado: `ycnmgkvlzyenopfjhkml` (região us-east-1), separado do
projeto "Veliora" de produção — nenhum dado de clínicas/pacientes clientes
passa por aqui.

Tabelas principais:

- `profiles` — funcionários do comercial (`role`: `admin` | `sales`)
- `leads` — clínicas odontológicas em prospecção (nome, contato, cidade,
  origem, estágio do funil, valor estimado, responsável)
- `lead_activities` — histórico de ligações, notas, WhatsApp, reuniões, etc.

RLS garante que `sales` só lê/escreve leads onde `owner_id = auth.uid()`,
enquanto `admin` tem acesso irrestrito. Um trigger impede que um usuário
`sales` promova a si mesmo a `admin` pela API.

## Deploy

Qualquer host Node funciona (Vercel é o caminho mais simples dado que o
Next.js é da Vercel). Configure as mesmas variáveis de `.env.example` no
provedor de deploy.

## DIMENSION 04 (`/dimension-04`)

Experiência experimental, só front-end, sem banco de dados — não faz parte
do CRM e não requer login nem `SUPABASE_*`. Veja
[`src/app/dimension-04/README.md`](src/app/dimension-04/README.md).
