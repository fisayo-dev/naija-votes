import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Hourglass } from "@/components/ui/icons";
import { VerifyButton } from "@/components/vote/verify-button";
import { api, ApiError } from "@/lib/api";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Verification", robots: { index: false } };

type Outcome = { status: "approved" | "declined" | "in_review" | "pending"; reason?: string };

/** Didit redirects here with ?verificationSessionId=…; the API confirms the decision server-to-server. */
async function Result({ searchParams }: { searchParams: PageProps<"/vote/verify">["searchParams"] }) {
  const { token } = await requireUser("/vote");
  const sp = await searchParams;
  const sessionId = typeof sp.verificationSessionId === "string" ? sp.verificationSessionId : null;

  let outcome: Outcome;
  try {
    outcome = sessionId
      ? await api<Outcome>("/verification/complete", { method: "POST", token, body: { sessionId } })
      : { status: "declined", reason: "We didn't get a verification session back from Didit." };
  } catch (e) {
    outcome = { status: "declined", reason: e instanceof ApiError ? e.message : "Verification failed." };
  }

  const view = {
    approved: { title: "You're verified", body: "Your test verification passed." },
    in_review: { title: "Almost there", body: "Didit is still checking your test verification. This page will be ready to retry in a minute." },
    pending: { title: "Almost there", body: "Didit is still checking your test verification. This page will be ready to retry in a minute." },
    declined: { title: "We couldn't verify you", body: outcome.reason ?? "The test verification didn't pass. Good light and a flat card usually fix it." },
  }[outcome.status];

  return (
    <>
      <h1 className="text-5xl font-extralight tracking-[-0.04em]">{view.title}</h1>
      <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">{view.body}</p>
      <div className="mt-10">
        {outcome.status === "approved" ? (
          <Button asChild size="lg"><Link href="/vote">Continue to your ballot</Link></Button>
        ) : outcome.status === "declined" ? (
          <VerifyButton label="Try again" />
        ) : (
          <Button asChild size="lg" variant="outline"><Link href="/vote">Back to your ballot</Link></Button>
        )}
      </div>
    </>
  );
}

export default function VerifyPage(props: PageProps<"/vote/verify">) {
  return (
    <section className="container-page flex min-h-[60vh] max-w-3xl flex-col items-center justify-center py-20 text-center sm:py-28">
      <Suspense
        fallback={
          <div role="status" className="flex flex-col items-center gap-6">
            <Hourglass className="size-24 animate-hourglass-tilt text-primary" strokeWidth={1.4} />
            <p className="text-lg text-muted-foreground">Checking your test verification…</p>
          </div>
        }
      >
        <Result searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}
