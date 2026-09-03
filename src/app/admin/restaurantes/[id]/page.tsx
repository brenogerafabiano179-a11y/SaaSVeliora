import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/money";
import { createCategory, deleteProduct } from "../../actions";

export const dynamic = "force-dynamic";

export default async function RestaurantAdminPage({
  params,
}: {
  params: { id: string };
}) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: params.id },
    include: {
      categories: { orderBy: { position: "asc" } },
      products: { orderBy: { position: "asc" }, include: { category: true } },
    },
  });
  if (!restaurant) notFound();

  const createCategoryWithId = createCategory.bind(null, restaurant.id);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{restaurant.name}</h1>
          <Link
            href={`/${restaurant.slug}`}
            target="_blank"
            className="text-sm text-brand hover:underline"
          >
            Ver cardápio público →
          </Link>
        </div>
        <Link
          href={`/admin/restaurantes/${restaurant.id}/produtos/novo`}
          className="rounded-lg bg-brand px-4 py-2 font-semibold hover:bg-brand-dark"
        >
          + Novo produto
        </Link>
      </div>

      <table className="mb-8 w-full overflow-hidden rounded-xl border border-white/10 text-left text-sm">
        <thead className="bg-white/5 text-white/60">
          <tr>
            <th className="px-4 py-3">Produto</th>
            <th className="px-4 py-3">Categoria</th>
            <th className="px-4 py-3">Preço</th>
            <th className="px-4 py-3">3D/AR</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {restaurant.products.map((p) => (
            <tr key={p.id} className="border-t border-white/10">
              <td className="px-4 py-3 font-medium">{p.name}</td>
              <td className="px-4 py-3 text-white/60">
                {p.category?.name ?? "—"}
              </td>
              <td className="px-4 py-3">{formatCents(p.priceCents)}</td>
              <td className="px-4 py-3">
                {p.modelUrl ? (
                  <span className="text-green-400">✓</span>
                ) : (
                  <span className="text-white/30">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/restaurantes/${restaurant.id}/produtos/${p.id}/editar`}
                  className="mr-3 text-brand hover:underline"
                >
                  Editar
                </Link>
                <form
                  action={deleteProduct.bind(null, restaurant.id, p.id)}
                  className="inline"
                >
                  <button className="text-red-400 hover:underline">
                    Excluir
                  </button>
                </form>
              </td>
            </tr>
          ))}
          {restaurant.products.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-white/40">
                Nenhum produto cadastrado ainda.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-3 font-semibold">Categorias</h2>
        <ul className="mb-4 flex flex-wrap gap-2">
          {restaurant.categories.map((c) => (
            <li
              key={c.id}
              className="rounded-full bg-white/10 px-3 py-1 text-sm"
            >
              {c.name}
            </li>
          ))}
        </ul>
        <form action={createCategoryWithId} className="flex gap-3">
          <input
            name="name"
            placeholder="Nova categoria (ex: Bebidas)"
            required
            className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
          <button className="rounded-lg bg-white/10 px-4 py-2 font-semibold hover:bg-white/20">
            Adicionar
          </button>
        </form>
      </div>
    </div>
  );
}
