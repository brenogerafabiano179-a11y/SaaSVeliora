import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { saveProduct } from "../../../../../actions";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: { id: string; productId: string };
}) {
  const [restaurant, product] = await Promise.all([
    prisma.restaurant.findUnique({
      where: { id: params.id },
      include: { categories: true },
    }),
    prisma.product.findUnique({ where: { id: params.productId } }),
  ]);

  if (!restaurant || !product || product.restaurantId !== restaurant.id) {
    notFound();
  }

  const action = saveProduct.bind(null, restaurant.id, product!.id);

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">
        Editar produto — {restaurant!.name}
      </h1>
      <ProductForm action={action} categories={restaurant!.categories} product={product!} />
    </div>
  );
}
