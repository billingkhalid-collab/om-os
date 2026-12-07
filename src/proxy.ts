import { NextResponse, type NextRequest } from "next/server";

/**
 * Site-wide login (HTTP Basic). Active only when OMOS_PASSWORD is set.
 * Username: OMOS_USER (default "om").
 */
export function proxy(request: NextRequest) {
  const password = process.env.OMOS_PASSWORD;
  if (!password) return NextResponse.next();
  const user = process.env.OMOS_USER ?? "om";
  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    const [u, ...rest] = atob(header.slice(6)).split(":");
    if (u === user && rest.join(":") === password) return NextResponse.next();
  }
  return new NextResponse("Login required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="OM-OS", charset="UTF-8"' } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
