import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veliora — Cardápio 3D com Realidade Aumentada",
  description:
    "Cardápio digital que mostra cada prato em 3D e em tamanho real via realidade aumentada.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#0b0b0f] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
