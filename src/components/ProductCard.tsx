import Link from "next/link";
import { formatCents } from "@/lib/money";

type Props = {
  restaurantSlug: string;
  product: {
    id: string;
    name: string;
    description: string | null;
    priceCents: number;
    modelUrl: string | null;
  };
};

export default function ProductCard({ restaurantSlug, product }: Props) {
  return (
    <Link
      href={`/${restaurantSlug}/produto/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-brand/60 hover:bg-white/10"
    >
      <div className="flex h-40 items-center justify-center bg-gradient-to-br from-white/5 to-white/0">
        {product.modelUrl ? (
          <span className="rounded-full bg-brand/20 px-3 py-1 text-xs font-semibold text-brand">
            Ver em 3D / AR
          </span>
        ) : (
          <span className="text-xs text-white/40">Sem modelo 3D</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-semibold text-white group-hover:text-brand">
          {product.name}
        </h3>
        {product.description && (
          <p className="line-clamp-2 text-sm text-white/60">
            {product.description}
          </p>
        )}
        <span className="mt-2 font-bold text-brand">
          {formatCents(product.priceCents)}
        </span>
      </div>
    </Link>
  );
}
