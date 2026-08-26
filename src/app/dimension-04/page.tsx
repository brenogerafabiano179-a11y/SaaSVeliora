"use client";

import dynamic from "next/dynamic";

const Experience = dynamic(
  () => import("@/components/experience/Experience").then((mod) => mod.Experience),
  { ssr: false, loading: () => <div className="fixed inset-0 bg-black" /> }
);

export default function Dimension04Page() {
  return <Experience />;
}
