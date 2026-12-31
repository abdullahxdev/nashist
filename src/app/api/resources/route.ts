import type { NextRequest } from "next/server";
import { callApi } from "@/lib/proxy";

export async function GET(req: NextRequest) {
  return callApi(req, `/resources${req.nextUrl.search}`);
}
