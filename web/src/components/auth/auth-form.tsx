"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { login, signup } from "@/actions/auth";
import { NIGERIAN_STATES } from "@/configs/states";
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

function StateField({ error }: { error?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="state" className="pl-5 text-muted-foreground">State of registration</Label>
      <Select name="state" required autoComplete="address-level1">
        <SelectTrigger id="state" aria-invalid={!!error} aria-describedby={error ? "state-error" : undefined}>
          <SelectValue placeholder="Select your state" />
        </SelectTrigger>
        <SelectContent>
          {NIGERIAN_STATES.map((s) => (
            <SelectItem key={s} value={s}>{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>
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
