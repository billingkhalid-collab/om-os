import type { Metadata } from "next";
import EldSettings from "@/components/EldSettings";

export const metadata: Metadata = { title: "Settings · OM-OS" };

export default function Page() {
  return <EldSettings />;
}
