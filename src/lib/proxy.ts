import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { apiFetch } from "@/lib/api";
import { getLogger } from "@/lib/logger";
import type { Role } from "@/types";

interface ProxyOptions {
  method?: "GET" | "POST" | "PATCH";
  role?: Role;
  body?: string;
}

// Used by the route handlers. Checks login and role on the server, then calls
// the backend with the access token and passes its status and body back.
export async function callApi(req: NextRequest, path: string, { method = "GET", role, body }: ProxyOptions = {}) {
  const log = getLogger(req.headers);
  let token: string | undefined;

  if (role) {
    const session = await getToken({ req });
    if (!session) {
      log.warn({ path }, "rejected: not logged in");
      return NextResponse.json({ message: "Please log in first" }, { status: 401 });
    }
    if (session.role !== role) {
      log.warn({ path, role: session.role }, "rejected: wrong role");
      return NextResponse.json({ message: `Only ${role} can do this` }, { status: 403 });
    }
    token = session.accessToken;
  }

  try {
    const res = await apiFetch(path, {
      method,
      body,
      token,
      correlationId: req.headers.get("x-correlation-id"),
      cache: "no-store",
    });
    const data = await res.json();
    log.info({ method, path, status: res.status }, "backend responded");
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    log.error({ err, method, path }, "backend call failed");
    return NextResponse.json({ message: "The booking service is not available right now" }, { status: 502 });
  }
}
