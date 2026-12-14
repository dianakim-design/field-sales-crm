import type { Metadata } from "next";
import { ComponentKit } from "@/components/kit/component-kit";

export const metadata: Metadata = { title: "Component kit", robots: { index: false } };

export default function KitPage() {
  return <ComponentKit />;
}
