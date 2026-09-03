import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { saveProduct } from "../../../../actions";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage({
  params,
}: {
  params: { id: string };
}) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: params.id },
    include: { categories: true },
  });
  if (!restaurant) notFound();

  const action = saveProduct.bind(null, restaurant.id, null);

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">Novo produto — {restaurant.name}</h1>
      <ProductForm action={action} categories={restaurant.categories} />
    </div>
  );
}
