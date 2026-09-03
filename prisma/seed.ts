import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Modelos glTF/GLB públicos de demonstração (hospedados pelo próprio projeto
// model-viewer). Servem só para mostrar o fluxo 3D/AR funcionando — cada
// restaurante real sobe (ou encomenda) o escaneamento 3D do próprio prato.
const DEMO_MODELS = {
  chair:
    "https://modelviewer.dev/shared-assets/models/ShopifyModels/Chair.glb",
  planter:
    "https://modelviewer.dev/shared-assets/models/ShopifyModels/GeoPlanter.glb",
  toyTrain:
    "https://modelviewer.dev/shared-assets/models/ShopifyModels/ToyTrain.glb",
};

async function main() {
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      slug: "demo",
      name: "Veliora Burger House",
      description:
        "Cardápio de demonstração do Veliora — veja os pratos em 3D e no tamanho real com AR antes de pedir.",
      logoUrl: null,
      coverUrl: null,
      categories: {
        create: [
          { name: "Pratos principais", position: 0 },
          { name: "Sobremesas", position: 1 },
        ],
      },
    },
    include: { categories: true },
  });

  const principais = restaurant.categories.find(
    (c) => c.name === "Pratos principais"
  )!;
  const sobremesas = restaurant.categories.find(
    (c) => c.name === "Sobremesas"
  )!;

  await prisma.product.upsert({
    where: { id: "demo-marmita" },
    update: {},
    create: {
      id: "demo-marmita",
      name: "Marmita Fitness 500ml",
      description:
        "Arroz, frango grelhado e legumes salteados. Use o botão AR para ver o tamanho real do pote em cima da sua mesa.",
      priceCents: 2490,
      photoUrl: null,
      modelUrl: DEMO_MODELS.planter,
      iosModelUrl: null,
      widthMeters: 0.16,
      heightMeters: 0.08,
      depthMeters: 0.16,
      restaurantId: restaurant.id,
      categoryId: principais.id,
      position: 0,
    },
  });

  await prisma.product.upsert({
    where: { id: "demo-burger" },
    update: {},
    create: {
      id: "demo-burger",
      name: "Cheeseburger Artesanal",
      description:
        "Pão brioche, blend 180g, queijo cheddar e molho da casa. Compare o tamanho real com a sua mão antes de pedir.",
      priceCents: 3290,
      photoUrl: null,
      modelUrl: DEMO_MODELS.toyTrain,
      iosModelUrl: null,
      widthMeters: 0.12,
      heightMeters: 0.09,
      depthMeters: 0.12,
      restaurantId: restaurant.id,
      categoryId: principais.id,
      position: 1,
    },
  });

  await prisma.product.upsert({
    where: { id: "demo-sobremesa" },
    update: {},
    create: {
      id: "demo-sobremesa",
      name: "Petit Gâteau",
      description:
        "Bolo quente de chocolate com recheio cremoso e bola de sorvete. Veja o tamanho real da porção em AR.",
      priceCents: 1890,
      photoUrl: null,
      modelUrl: DEMO_MODELS.chair,
      iosModelUrl: null,
      widthMeters: 0.1,
      heightMeters: 0.06,
      depthMeters: 0.1,
      restaurantId: restaurant.id,
      categoryId: sobremesas.id,
      position: 0,
    },
  });

  console.log(`Seed concluído. Cardápio demo: /demo`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
