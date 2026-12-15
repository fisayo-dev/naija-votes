"use client";

import { useActionState } from "react";
import { ArrowRight, Loader } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { startVerification } from "@/actions/vote";
import type { ActionState } from "@/types/user";

export function VerifyButton({ label = "Do a test verification" }: { label?: string }) {
  const [state, action, pending] = useActionState<ActionState>(startVerification, null);
  return (
    <form action={action} className="space-y-3">
      <Button type="submit" size="lg" disabled={pending} className="group">
        {pending ? <Loader className="animate-spin" /> : null}
        {label}
        {!pending && <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />}
      </Button>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
