import { NextResponse, type NextRequest } from "next/server";

/**
 * Routing and access control before render.
 *
 * - Voter-only pages (/vote, /profile) need a session cookie, else /login?next=….
 * - Login and signup send signed-in voters on to where they were going.
 *
 * This is the optimistic check only: it sees the cookie, not whether the session
 * is still valid. Pages and server actions still call requireUser(), and the API
 * checks the token on every request.
 */
const COOKIE = "nv_session";
const PRIVATE = ["/vote", "/profile"];
const GUEST_ONLY = ["/login", "/signup"];

const matches = (path: string, prefixes: string[]) => prefixes.some((p) => path === p || path.startsWith(`${p}/`));

/** Same-site relative paths only, so ?next= can't send voters off-site. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/vote";
}

/** Is the cookie's session still live? Only checked on login/signup, so a stale cookie can't cause a redirect loop. */
async function sessionIsValid(req: NextRequest, token: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const key = process.env.INTERNAL_API_KEY;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "";
  try {
    const res = await fetch(`${apiUrl}/v1/auth/me`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(key && { "X-Internal-Key": key, "X-Client-User-Agent": req.headers.get("user-agent") ?? "", ...(ip && { "X-Client-IP": ip }) }),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (res.status === 401) return false;
    return res.ok ? true : null;
  } catch {
    return null; // API unreachable: let the page decide.
  }
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get(COOKIE)?.value;
  // Server actions POST to the page's route; leave them to requireUser() so their responses stay intact.
  const isNavigation = req.method === "GET" || req.method === "HEAD";

  if (matches(pathname, PRIVATE)) {
    if (!token && isNavigation) {
      const login = new URL("/login", req.url);
      login.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(login);
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  if (matches(pathname, GUEST_ONLY) && token && isNavigation) {
    const valid = await sessionIsValid(req, token);
    if (valid) return NextResponse.redirect(new URL(safeNext(req.nextUrl.searchParams.get("next")), req.url));
    if (valid === false) {
      const res = NextResponse.next();
      res.cookies.delete(COOKIE);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/vote/:path*", "/profile/:path*", "/login", "/signup"],
};
