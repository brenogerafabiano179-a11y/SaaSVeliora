import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/money";
import ProductModelViewer from "@/components/ProductModelViewer";

export const dynamic = "force-dynamic";

async function getProduct(slug: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: { id: productId, restaurant: { slug } },
    include: { restaurant: true },
  });
  return product;
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string; productId: string };
}) {
  const product = await getProduct(params.slug, params.productId);
  if (!product) notFound();

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <Link
        href={`/${params.slug}`}
        className="mb-4 inline-block text-sm text-white/60 hover:text-white"
      >
        ← Voltar ao cardápio
      </Link>

      {product.modelUrl ? (
        <ProductModelViewer
          modelUrl={product.modelUrl}
          iosModelUrl={product.iosModelUrl}
          alt={product.name}
          widthMeters={product.widthMeters}
          heightMeters={product.heightMeters}
          depthMeters={product.depthMeters}
        />
      ) : (
        <div className="flex h-64 items-center justify-center rounded-2xl bg-white/5 text-white/40">
          Sem modelo 3D cadastrado para este item.
        </div>
      )}

      <div className="mt-6">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        {product.description && (
          <p className="mt-2 text-white/70">{product.description}</p>
        )}
        <p className="mt-4 text-2xl font-bold text-brand">
          {formatCents(product.priceCents)}
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/60">
        <p className="font-semibold text-white/80">Como funciona o AR</p>
        <p className="mt-1">
          Toque em &ldquo;Ver no tamanho real (AR)&rdquo;, aponte a câmera para
          uma superfície plana (a mesa, por exemplo) e o produto aparecerá no
          tamanho real — dá para colocar a mão do lado e comparar antes de pedir.
        </p>
      </div>
    </main>
  );
}
