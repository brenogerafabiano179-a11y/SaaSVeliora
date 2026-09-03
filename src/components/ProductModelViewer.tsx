"use client";

import { useEffect } from "react";

type Props = {
  modelUrl: string;
  iosModelUrl?: string | null;
  alt: string;
  widthMeters?: number | null;
  heightMeters?: number | null;
  depthMeters?: number | null;
};

function formatDimensions(
  w?: number | null,
  h?: number | null,
  d?: number | null
) {
  if (!w && !h && !d) return null;
  const parts = [w, h, d]
    .filter((v): v is number => typeof v === "number")
    .map((v) => Math.round(v * 100));
  return `${parts.join(" x ")} cm`;
}

export default function ProductModelViewer({
  modelUrl,
  iosModelUrl,
  alt,
  widthMeters,
  heightMeters,
  depthMeters,
}: Props) {
  const dimensions = formatDimensions(widthMeters, heightMeters, depthMeters);

  useEffect(() => {
    // Carregado só no navegador: o pacote referencia globais do DOM (self,
    // customElements) que não existem durante a renderização no servidor.
    import("@google/model-viewer");
  }, []);

  return (
    <div className="w-full">
      <model-viewer
        src={modelUrl}
        ios-src={iosModelUrl ?? undefined}
        alt={alt}
        poster={undefined}
        ar
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed"
        ar-placement="floor"
        camera-controls
        auto-rotate
        shadow-intensity="1"
        exposure="1"
        loading="eager"
        reveal="auto"
        style={{
          width: "100%",
          height: "420px",
          backgroundColor: "#16161d",
          borderRadius: "1rem",
          // @ts-expect-error -- CSS custom properties suportadas pelo model-viewer
          "--poster-color": "transparent",
        }}
      >
        <button
          slot="ar-button"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-brand px-6 py-3 font-semibold text-white shadow-lg active:scale-95"
        >
          Ver no tamanho real (AR)
        </button>
      </model-viewer>

      {dimensions && (
        <p className="mt-3 text-center text-sm text-white/60">
          Tamanho real aproximado: <span className="font-medium">{dimensions}</span>
          {" "}— aponte a câmera para a mesa para comparar.
        </p>
      )}
    </div>
  );
}
