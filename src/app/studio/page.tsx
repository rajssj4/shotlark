import type { Metadata } from "next";
import { Suspense } from "react";
import { Studio } from "@/components/studio";

export const metadata: Metadata = { title: "The studio — Shotlark" };
export default function StudioPage() {
  return (
    <Suspense
      fallback={<div className="studio-loading">Opening your studio…</div>}
    >
      <Studio />
    </Suspense>
  );
}
