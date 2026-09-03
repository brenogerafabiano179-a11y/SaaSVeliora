"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE } from "@/middleware";

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");

  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    redirect(`/admin/login?error=1&next=${encodeURIComponent(next)}`);
  }

  cookies().set(ADMIN_COOKIE, "granted", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 horas
  });

  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  cookies().delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

export async function createRestaurant(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "");

  if (!name || !slug) return;

  const restaurant = await prisma.restaurant.create({
    data: { name, slug },
  });

  revalidatePath("/admin");
  redirect(`/admin/restaurantes/${restaurant.id}`);
}

export async function createCategory(restaurantId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;

  await prisma.category.create({ data: { name, restaurantId } });
  revalidatePath(`/admin/restaurantes/${restaurantId}`);
}

function parseMeters(value: FormDataEntryValue | null): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function saveProduct(
  restaurantId: string,
  productId: string | null,
  formData: FormData
) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const priceReais = Number(formData.get("price") ?? 0);
  const priceCents = Math.round(priceReais * 100);
  const modelUrl = String(formData.get("modelUrl") ?? "").trim() || null;
  const iosModelUrl = String(formData.get("iosModelUrl") ?? "").trim() || null;
  const categoryId = String(formData.get("categoryId") ?? "").trim() || null;
  const widthMeters = parseMeters(formData.get("widthMeters"));
  const heightMeters = parseMeters(formData.get("heightMeters"));
  const depthMeters = parseMeters(formData.get("depthMeters"));
  const available = formData.get("available") === "on";

  if (!name || !Number.isFinite(priceCents)) return;

  const data = {
    name,
    description,
    priceCents,
    modelUrl,
    iosModelUrl,
    categoryId,
    widthMeters,
    heightMeters,
    depthMeters,
    available,
  };

  if (productId) {
    await prisma.product.update({ where: { id: productId }, data });
  } else {
    await prisma.product.create({ data: { ...data, restaurantId } });
  }

  revalidatePath(`/admin/restaurantes/${restaurantId}`);
  redirect(`/admin/restaurantes/${restaurantId}`);
}

export async function deleteProduct(restaurantId: string, productId: string) {
  await prisma.product.delete({ where: { id: productId } });
  revalidatePath(`/admin/restaurantes/${restaurantId}`);
}
