# Veliora — Cardápio digital com 3D e Realidade Aumentada

SaaS de cardápio digital para restaurantes, lanchonetes e qualquer negócio de
alimentação. Cada produto pode ter um modelo 3D associado; o cliente abre o
cardápio no celular, gira o prato em 3D e, com um toque, abre a câmera em
realidade aumentada para ver o produto **no tamanho real** em cima da mesa —
dá até para comparar o tamanho com a própria mão antes de pedir.

## Como a parte de 3D/AR funciona

A visualização usa o [`<model-viewer>`](https://modelviewer.dev) do Google
(baseado em Three.js + WebXR), em vez de um motor AR customizado — é o padrão
de mercado para esse caso de uso e já resolve as duas plataformas:

- **Android/Chrome**: WebXR / Scene Viewer.
- **iPhone/Safari**: AR Quick Look (precisa de um modelo `.usdz` além do `.glb`).

O tamanho real é garantido pelo atributo `ar-scale="fixed"`: o modelo aparece
na escala verdadeira do arquivo 3D (não é redimensionado para "caber" na
tela). Por isso cada produto tem no banco a largura/altura/profundidade em
metros (`widthMeters`, `heightMeters`, `depthMeters`) — usadas só para exibir
a legenda de tamanho na página do produto; a escala real em si vem de como o
modelo `.glb`/`.usdz` foi modelado (1 unidade = 1 metro).

> Os modelos 3D do cardápio de demonstração (`/demo`) são modelos públicos de
> exemplo do próprio projeto model-viewer — servem só para mostrar o fluxo
> funcionando. Cada restaurante real precisa fornecer o escaneamento/modelagem
> 3D do próprio prato (empresas de escaneamento 3D de alimentos, ou uma
> modelagem feita sob encomenda).

## Stack

- **Next.js 14** (App Router) + TypeScript + Tailwind CSS
- **Prisma** + SQLite (`prisma/schema.prisma`) — trocar facilmente por
  Postgres/MySQL em produção (só mudar `datasource` e `DATABASE_URL`)
- **@google/model-viewer** para 3D/AR (carregado só no client, ver nota abaixo)

## Estrutura

```
src/app/                      → páginas públicas e admin (App Router)
  page.tsx                    → landing page do SaaS
  [slug]/page.tsx              → cardápio público do restaurante
  [slug]/produto/[productId]/  → página do produto com o visualizador 3D/AR
  admin/                       → painel administrativo (protegido por senha)
src/components/
  ProductModelViewer.tsx       → wrapper do <model-viewer>
  ProductForm.tsx              → formulário de produto (nome, preço, modelo 3D…)
prisma/schema.prisma           → modelo de dados (Restaurant, Category, Product)
prisma/seed.ts                 → cardápio de demonstração (/demo)
```

Modelo de dados é multi-tenant: cada `Restaurant` tem seu próprio `slug`
(vira a URL do cardápio, ex: `/burger-house`), categorias e produtos.

## Rodando localmente

```bash
npm install
cp .env.example .env      # ajuste ADMIN_PASSWORD
npm run db:push           # cria o banco SQLite a partir do schema
npm run db:seed           # popula o restaurante de demonstração
npm run dev
```

- Cardápio de demonstração: `http://localhost:3000/demo`
- Painel admin: `http://localhost:3000/admin` (senha em `ADMIN_PASSWORD`)

## Cadastrando um produto com modelo 3D

No painel admin (`/admin` → escolher/criar o restaurante → "Novo produto"):

1. Nome, descrição, preço e categoria.
2. **URL do modelo `.glb`** — usado no Android e na visualização 3D no navegador.
3. **URL do modelo `.usdz`** (opcional, mas recomendado) — usado no AR Quick
   Look do iPhone/Safari.
4. Largura/altura/profundidade em metros — usadas apenas na legenda de
   tamanho mostrada ao cliente.

Os arquivos `.glb`/`.usdz` ficam hospedados externamente (S3, Cloudinary,
Vercel Blob, etc.) — o campo no admin é só a URL pública do arquivo. Um
upload direto de arquivo pelo painel é uma extensão natural, mas não foi
incluído nesta primeira versão para manter o escopo pequeno.

## Autenticação do admin

O painel usa uma senha única (`ADMIN_PASSWORD`) guardada em cookie de sessão
— suficiente para validar o produto, mas **precisa ser trocada por
autenticação de verdade** (login por restaurante, NextAuth/Clerk, etc.) antes
de vender para múltiplos clientes reais, já que hoje uma única senha dá
acesso a todos os restaurantes cadastrados.

## Notas técnicas

- O `<model-viewer>` é um Web Component que usa APIs de navegador (`self`,
  `customElements`) — por isso é importado dinamicamente dentro de um
  `useEffect` (`ProductModelViewer.tsx`), evitando quebrar a renderização no
  servidor (SSR).
- `next audit`: fixado em `next@14.2.35` (última correção de segurança da
  série 14.x). Um alerta de "Server Actions" (`GHSA-955p-x3mx-jcvp`) só tem
  correção publicada em versões mais recentes do Next 16 — migrar para o
  Next 15/16 é uma tarefa futura recomendada antes de produção (envolve
  mudanças de API, como `params`/`cookies()` assíncronos).
