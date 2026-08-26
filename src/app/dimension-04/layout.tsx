import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DIMENSION 04",
  description:
    "An experimental, front-end-only visualization of spacetime as a navigable dimension — scroll through time, rotate a tesseract, and approach a black hole.",
};

export default function Dimension04Layout({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 bg-black">{children}</div>;
}
