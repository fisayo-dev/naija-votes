import "server-only";
import { headers as requestHeaders } from "next/headers";
import { siteConfig } from "@/configs/site";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}

type Options = Omit<RequestInit, "body"> & { body?: unknown; token?: string };

/**
 * The API sees this server, not the visitor. With the shared key it trusts the
 * visitor's IP and user agent we forward, which its bot detection and rate
 * limits (Arcjet) need.
 */
async function visitorHeaders(): Promise<Record<string, string>> {
  const key = process.env.INTERNAL_API_KEY;
  if (!key) return {};
  try {
    const h = await requestHeaders();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
    return {
      "X-Internal-Key": key,
      "X-Client-User-Agent": h.get("user-agent") ?? "",
      ...(ip && { "X-Client-IP": ip }),
    };
  } catch {
    return { "X-Internal-Key": key }; // outside a request (e.g. at build time)
  }
}

/** Server-side fetch to the NaijaVotes API. Never call from the browser. */
export async function api<T>(path: string, { body, token, headers, ...init }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${siteConfig.apiUrl}/v1${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(await visitorHeaders()),
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(503, "We can't reach the voting service right now. Try again in a moment.");
  }
  const json = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, json?.error?.message ?? "Something went wrong.", json?.error?.fields);
  }
  return json as T;
}
