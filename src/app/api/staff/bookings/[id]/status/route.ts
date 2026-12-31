import type { NextRequest } from "next/server";
import { callApi } from "@/lib/proxy";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // role: "staff" makes callApi check the role again on the server.
  return callApi(req, `/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    role: "staff",
    body: await req.text(),
  });
}
