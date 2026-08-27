import type { Metadata } from "next";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Archaeology — A Field Guide",
  description:
    "What archaeology actually studies and how it works: periodization, dating methods, landmark discoveries, subfields, modern technology, and the ethics of the discipline.",
};

export default function ArqueologiaLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${fraunces.variable} bg-[#f3ede2] text-[#2b241c] antialiased`}>{children}</div>;
}
