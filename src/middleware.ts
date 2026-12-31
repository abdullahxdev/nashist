import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { getLogger } from "@/lib/logger";

const VALID_ID = /^[\w.:-]{1,128}$/;

export async function middleware(req: NextRequest) {
  const incoming = req.headers.get("x-correlation-id");
  const correlationId = incoming && VALID_ID.test(incoming) ? incoming : crypto.randomUUID();

  const headers = new Headers(req.headers);
  headers.set("x-correlation-id", correlationId);

  const { pathname } = req.nextUrl;
  const log = getLogger(headers);
  log.info({ method: req.method, path: pathname }, "request received");

  let response = NextResponse.next({ request: { headers } });

  const isStaffPage = pathname.startsWith("/staff");
  if (isStaffPage || pathname.startsWith("/dashboard")) {
    const token = await getToken({ req });
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname + req.nextUrl.search);
      log.warn({ path: pathname }, "not logged in, redirecting to login");
      response = NextResponse.redirect(loginUrl);
    } else if (isStaffPage && token.role !== "staff") {
      log.warn({ path: pathname, role: token.role }, "wrong role, redirecting");
      response = NextResponse.redirect(new URL("/forbidden", req.url));
    }
  }

  response.headers.set("x-correlation-id", correlationId);
  return response;
}

export const config = {
  runtime: "nodejs", // pino needs Node.js
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
