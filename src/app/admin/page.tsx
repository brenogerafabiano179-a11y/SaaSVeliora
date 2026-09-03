import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createRestaurant } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const restaurants = await prisma.restaurant.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">Restaurantes</h1>

      <ul className="mb-8 flex flex-col gap-3">
        {restaurants.map((r) => (
          <li key={r.id}>
            <Link
              href={`/admin/restaurantes/${r.id}`}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-brand/60"
            >
              <span>
                <span className="font-semibold">{r.name}</span>{" "}
                <span className="text-white/40">/{r.slug}</span>
              </span>
              <span className="text-sm text-white/50">
                {r._count.products} produto(s)
              </span>
            </Link>
          </li>
        ))}
        {restaurants.length === 0 && (
          <p className="text-white/50">Nenhum restaurante cadastrado.</p>
        )}
      </ul>

      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-3 font-semibold">Novo restaurante</h2>
        <form action={createRestaurant} className="flex flex-col gap-3 sm:flex-row">
          <input
            name="name"
            placeholder="Nome do restaurante"
            required
            className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
          <input
            name="slug"
            placeholder="url-do-cardapio (ex: burger-house)"
            required
            className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
          <button
            type="submit"
            className="rounded-lg bg-brand px-4 py-2 font-semibold hover:bg-brand-dark"
          >
            Criar
          </button>
        </form>
      </div>
    </div>
  );
}
