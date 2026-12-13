"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { NIGERIAN_STATES } from "@/configs/states";
import { api, ApiError } from "@/lib/api";
import { clearSession, getSessionToken, setSessionToken } from "@/lib/session";
import type { ActionState, User } from "@/types/user";

const name = z
  .string()
  .trim()
  .min(2, "At least 2 letters")
  .max(50, "Keep it under 50 characters")
  .regex(/^[\p{L}][\p{L}' -]*$/u, "Letters, spaces, hyphens and apostrophes only");

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email").max(254, "Too long"));

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(128, "Too long"),
});

const signupSchema = z.object({
  firstName: name,
  lastName: name,
  email,
  password: z.string().min(8, "Use at least 8 characters").max(128, "Too long"),
  state: z.enum(NIGERIAN_STATES, { error: "Pick your state" }),
});

/** Only allow same-site relative redirects. */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/vote";
}

async function authenticate(path: "/auth/signup" | "/auth/login", formData: FormData): Promise<ActionState> {
  const field = (k: string) => formData.get(k) ?? "";
  const parsed =
    path === "/auth/signup"
      ? signupSchema.safeParse({
          firstName: field("firstName"),
          lastName: field("lastName"),
          email: field("email"),
          password: field("password"),
          state: field("state"),
        })
      : loginSchema.safeParse({ email: field("email"), password: field("password") });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  try {
    const { token } = await api<{ token: string; user: User }>(path, { method: "POST", body: parsed.data });
    await setSessionToken(token);
  } catch (e) {
    if (e instanceof ApiError) return { error: e.message, fieldErrors: e.fieldErrors };
    throw e;
  }
  redirect(safeNext(formData.get("next")));
}

export async function signup(_: ActionState, formData: FormData) {
  return authenticate("/auth/signup", formData);
}

export async function login(_: ActionState, formData: FormData) {
  return authenticate("/auth/login", formData);
}

export async function logout() {
  const token = await getSessionToken();
  // Revoke the session server-side too; the cookie goes either way.
  if (token) await api("/auth/logout", { method: "POST", token }).catch(() => {});
  await clearSession();
  redirect("/");
}
