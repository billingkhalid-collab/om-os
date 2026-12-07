import type { Metadata } from "next";
import HosBoard from "@/components/HosBoard";

export const metadata: Metadata = { title: "Live HOS · OM-OS" };

export default function Page() {
  return <HosBoard />;
}
