import { getEldSnapshot } from "@/lib/eld";

export async function GET() {
  return Response.json(await getEldSnapshot(), { headers: { "Cache-Control": "no-store" } });
}
