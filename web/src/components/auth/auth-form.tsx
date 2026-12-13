"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ChevronDown, Eye, EyeOff, Loader } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, signup } from "@/actions/auth";
import { NIGERIAN_STATES } from "@/configs/states";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/types/user";

type Mode = "signup" | "login";

const copy = {
  signup: { title: "Create your account", submit: "Create account", alt: "Already have an account?", altHref: "/login", altLabel: "Log in" },
  login: { title: "Welcome back", submit: "Log in", alt: "New here?", altHref: "/signup", altLabel: "Create an account" },
} as const;

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(mode === "signup" ? signup : login, null);
  const [showPassword, setShowPassword] = useState(false);
  const c = copy[mode];
  const err = state?.fieldErrors ?? {};
  const altHref = next ? `${c.altHref}?next=${encodeURIComponent(next)}` : c.altHref;

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-4xl font-extralight tracking-[-0.035em]">{c.title}</h1>
      <form action={action} className="mt-10 space-y-5" noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        {mode === "signup" && (
          <div className="grid grid-cols-2 gap-3">
            <Field id="firstName" label="First name" autoComplete="given-name" error={err.firstName} autoFocus />
            <Field id="lastName" label="Last name" autoComplete="family-name" error={err.lastName} />
          </div>
        )}
        {mode === "signup" && <StateField error={err.state} />}
        <Field
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          error={err.email}
          autoFocus={mode === "login"}
        />
        <div className="space-y-2">
          <Label htmlFor="password" className="pl-5 text-muted-foreground">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              aria-invalid={!!err.password}
              aria-describedby={err.password ? "password-error" : undefined}
              minLength={8}
              required
              className="pr-14"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {err.password && <p id="password-error" className="pl-5 text-sm text-destructive">{err.password}</p>}
        </div>

        {state?.error && (
          <p role="alert" className="rounded-full bg-destructive/10 px-5 py-3 text-sm text-destructive">{state.error}</p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader className="animate-spin" />}
          {c.submit}
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        {c.alt}{" "}
        <Link href={altHref} className="font-medium text-foreground underline-offset-4 hover:underline">
          {c.altLabel}
        </Link>
      </p>
    </div>
  );
}

/** Native select: the OS picker is the fastest way through 37 options on a phone. */
function StateField({ error }: { error?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="state" className="pl-5 text-muted-foreground">State of registration</Label>
      <div className="relative">
        <select
          id="state"
          name="state"
          defaultValue=""
          required
          autoComplete="address-level1"
          aria-invalid={!!error}
          aria-describedby={error ? "state-error" : undefined}
          className={cn(
            "h-12 w-full appearance-none rounded-full border border-input bg-transparent pl-5 pr-12 text-base outline-none transition-[color,box-shadow] md:text-sm dark:bg-input/30",
            "invalid:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
          )}
        >
          <option value="" disabled>Select your state</option>
          {NIGERIAN_STATES.map((s) => (
            <option key={s} value={s} className="bg-background text-foreground">{s}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      {error && <p id="state-error" className="pl-5 text-sm text-destructive">{error}</p>}
    </div>
  );
}

function Field({ id, label, error, ...props }: { id: string; label: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="pl-5 text-muted-foreground">{label}</Label>
      <Input id={id} name={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} required {...props} />
      {error && <p id={`${id}-error`} className="pl-5 text-sm text-destructive">{error}</p>}
    </div>
  );
}
