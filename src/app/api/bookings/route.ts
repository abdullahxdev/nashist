import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { callApi } from "@/lib/proxy";

export async function GET(req: NextRequest) {
  return callApi(req, "/bookings/mine", { role: "student" });
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const res = await callApi(req, "/bookings", { method: "POST", role: "student", body });
  if (res.status === 201) {
    // Seats changed, so refresh the cached (ISR) page of this event.
    revalidatePath(`/resources/${JSON.parse(body).resourceId}`);
  }
  return res;
}
