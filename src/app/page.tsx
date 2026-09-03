import Link from "next/link";

const FEATURES = [
  {
    title: "Cardápio em 3D",
    description:
      "Cada prato vira um modelo 3D que o cliente gira, dá zoom e explora antes de decidir o pedido.",
  },
  {
    title: "Realidade aumentada no tamanho real",
    description:
      "O cliente aponta a câmera do celular para a mesa e vê o produto no tamanho verdadeiro — dá até para comparar com a mão.",
  },
  {
    title: "Funciona no celular do cliente",
    description:
      "Sem app para baixar: abre no navegador, no Android (WebXR) e no iPhone (AR Quick Look).",
  },
  {
    title: "Painel simples para o restaurante",
    description:
      "Cadastre produtos, preços e modelos 3D em minutos, sem depender de programador.",
  },
];

export default function LandingPage() {
  return (
    <main>
      <section className="mx-auto max-w-4xl px-4 pb-16 pt-20 text-center">
        <span className="mb-4 inline-block rounded-full bg-brand/20 px-4 py-1 text-sm font-semibold text-brand">
          Cardápio digital com 3D + AR
        </span>
        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
          Seu cliente vê o prato no tamanho real
          <br className="hidden sm:block" /> antes mesmo de pedir
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-white/60">
          O Veliora é um cardápio digital com visualização 3D e realidade
          aumentada, feito para restaurantes, lanchonetes e qualquer negócio
          de alimentação que quer vender mais mostrando o produto de verdade.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/demo"
            className="rounded-full bg-brand px-6 py-3 font-semibold hover:bg-brand-dark"
          >
            Ver cardápio de demonstração
          </Link>
          <Link
            href="/admin"
            className="rounded-full border border-white/20 px-6 py-3 font-semibold hover:bg-white/10"
          >
            Acessar painel administrativo
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl grid-cols-1 gap-6 px-4 pb-24 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-white/10 bg-white/5 p-6"
          >
            <h3 className="mb-2 font-semibold text-brand">{f.title}</h3>
            <p className="text-sm text-white/60">{f.description}</p>
          </div>
        ))}
      </section>

      <section className="border-t border-white/10 bg-white/[0.03] py-16">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="text-2xl font-bold">Como funciona</h2>
          <ol className="mx-auto mt-6 flex max-w-md flex-col gap-4 text-left text-white/70">
            <li>
              <strong className="text-white">1. Cadastre o cardápio.</strong>{" "}
              Nome, descrição, preço e o modelo 3D (.glb) de cada produto no
              painel admin.
            </li>
            <li>
              <strong className="text-white">2. Compartilhe o link.</strong>{" "}
              Cada restaurante recebe um cardápio próprio (ex: veliora.com/seu-restaurante),
              acessível por QR code na mesa.
            </li>
            <li>
              <strong className="text-white">3. O cliente experimenta em AR.</strong>{" "}
              Ele toca em &ldquo;Ver no tamanho real&rdquo;, aponta a câmera
              para a mesa e vê o prato do jeito que ele realmente é.
            </li>
          </ol>
        </div>
      </section>
    </main>
  );
}
