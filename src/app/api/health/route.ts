import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "@/lib/api";
import { getLogger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const log = getLogger(req.headers);
  log.info("health check started");

  let api: "up" | "down" = "down";
  try {
    const res = await apiFetch("/resources?page=1&limit=1", {
      cache: "no-store",
      correlationId: req.headers.get("x-correlation-id"),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) api = "up";
  } catch (err) {
    log.error({ err }, "API is not reachable");
  }

  const healthy = api === "up";
  const status = healthy ? 200 : 503;
  log.info({ status, api }, "health check finished");

  return NextResponse.json(
    {
      status: healthy ? "healthy" : "unhealthy",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status },
  );
}
