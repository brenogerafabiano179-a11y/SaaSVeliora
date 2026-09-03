import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

async function getRestaurant(slug: string) {
  return prisma.restaurant.findUnique({
    where: { slug },
    include: {
      categories: { orderBy: { position: "asc" } },
      products: {
        where: { available: true },
        orderBy: { position: "asc" },
      },
    },
  });
}

export default async function MenuPage({
  params,
}: {
  params: { slug: string };
}) {
  const restaurant = await getRestaurant(params.slug);
  if (!restaurant) notFound();

  const uncategorized = restaurant.products.filter((p) => !p.categoryId);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-10">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-bold">{restaurant.name}</h1>
        {restaurant.description && (
          <p className="mt-2 text-sm text-white/60">{restaurant.description}</p>
        )}
      </header>

      {restaurant.categories.map((category) => {
        const items = restaurant.products.filter(
          (p) => p.categoryId === category.id
        );
        if (items.length === 0) return null;
        return (
          <section key={category.id} className="mb-10">
            <h2 className="mb-4 text-lg font-semibold text-white/80">
              {category.name}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  restaurantSlug={restaurant.slug}
                  product={product}
                />
              ))}
            </div>
          </section>
        );
      })}

      {uncategorized.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-white/80">Outros</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {uncategorized.map((product) => (
              <ProductCard
                key={product.id}
                restaurantSlug={restaurant.slug}
                product={product}
              />
            ))}
          </div>
        </section>
      )}

      {restaurant.products.length === 0 && (
        <p className="text-center text-white/50">
          Nenhum produto cadastrado ainda.
        </p>
      )}
    </main>
  );
}
