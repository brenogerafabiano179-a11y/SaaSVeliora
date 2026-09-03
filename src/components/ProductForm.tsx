type Category = { id: string; name: string };

type ProductValues = {
  id?: string;
  name?: string;
  description?: string | null;
  priceCents?: number;
  modelUrl?: string | null;
  iosModelUrl?: string | null;
  categoryId?: string | null;
  widthMeters?: number | null;
  heightMeters?: number | null;
  depthMeters?: number | null;
  available?: boolean;
};

type Props = {
  action: (formData: FormData) => void;
  categories: Category[];
  product?: ProductValues;
};

export default function ProductForm({ action, categories, product }: Props) {
  const priceReais = product?.priceCents
    ? (product.priceCents / 100).toFixed(2)
    : "";

  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <label className="mb-1 block text-sm text-white/60">Nome</label>
        <input
          name="name"
          defaultValue={product?.name}
          required
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-white/60">Descrição</label>
        <textarea
          name="description"
          defaultValue={product?.description ?? ""}
          rows={3}
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm text-white/60">Preço (R$)</label>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={priceReais}
            required
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/60">Categoria</label>
          <select
            name="categoryId"
            defaultValue={product?.categoryId ?? ""}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          >
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <hr className="border-white/10" />
      <p className="text-sm font-semibold text-white/80">Modelo 3D / AR</p>

      <div>
        <label className="mb-1 block text-sm text-white/60">
          URL do modelo .glb (Android / Web)
        </label>
        <input
          name="modelUrl"
          defaultValue={product?.modelUrl ?? ""}
          placeholder="https://.../produto.glb"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm text-white/60">
          URL do modelo .usdz (AR Quick Look no iOS — opcional)
        </label>
        <input
          name="iosModelUrl"
          defaultValue={product?.iosModelUrl ?? ""}
          placeholder="https://.../produto.usdz"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="mb-1 block text-sm text-white/60">Largura (m)</label>
          <input
            name="widthMeters"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.widthMeters ?? ""}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/60">Altura (m)</label>
          <input
            name="heightMeters"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.heightMeters ?? ""}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-white/60">
            Profundidade (m)
          </label>
          <input
            name="depthMeters"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.depthMeters ?? ""}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 outline-none focus:border-brand"
          />
        </div>
      </div>
      <p className="-mt-2 text-xs text-white/40">
        As dimensões reais garantem que o AR mostre o produto no tamanho
        verdadeiro (ar-scale=&quot;fixed&quot;), em vez de ajustar o tamanho
        pra caber na tela.
      </p>

      <label className="flex items-center gap-2 text-sm text-white/70">
        <input
          type="checkbox"
          name="available"
          defaultChecked={product?.available ?? true}
        />
        Disponível no cardápio
      </label>

      <button
        type="submit"
        className="mt-2 rounded-lg bg-brand px-4 py-3 font-semibold hover:bg-brand-dark"
      >
        Salvar produto
      </button>
    </form>
  );
}
