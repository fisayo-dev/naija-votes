import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/types/user";

const COOKIE = "nv_session";
const MAX_AGE = 60 * 60 * 24 * 7;

export async function setSessionToken(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export async function getSessionToken() {
  return (await cookies()).get(COOKIE)?.value ?? null;
}

/**
 * Current user, or null. Reads cookies, so render it inside <Suspense>.
 * Cached per request: the header and mobile menu both ask without a second API call.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await getSessionToken();
  if (!token) return null;
  try {
    const { user } = await api<{ user: User }>("/auth/me", { token });
    return user;
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
});

export async function requireUser(next: string): Promise<{ user: User; token: string }> {
  const token = await getSessionToken();
  const user = token ? await getCurrentUser() : null;
  if (!user || !token) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { user, token };
}
