import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Check, Info } from "@/components/ui/icons";
import { VerifyButton } from "@/components/vote/verify-button";
import { requireUser } from "@/lib/session";
import { electionTitle, getElection } from "@/services/elections";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

async function Profile() {
  const { user } = await requireUser("/profile");
  const votes = Object.entries(user.votes ?? {}).flatMap(([electionId, candidateId]) => {
    const election = getElection(electionId);
    const pick = election?.candidates.find((c) => c.id === candidateId);
    return election && pick ? [{ electionId, title: electionTitle(election), name: pick.candidate.name, party: pick.party }] : [];
  });

  return (
    <>
      <h1 className="text-5xl font-extralight tracking-[-0.04em] sm:text-6xl">
        {user.firstName} {user.lastName}
      </h1>
      <p className="mt-3 text-muted-foreground">{user.email}</p>

      <h2 className="mt-14 text-xl font-medium tracking-tight">ID verification</h2>
      <div className="mt-4 rounded-[2rem] border p-6">
        {user.verified ? (
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-4" strokeWidth={3} />
            </span>
            <div>
              <p className="font-medium">Verified</p>
              <p className="text-sm text-muted-foreground">
                {user.state ? `Your voter's card is registered in ${user.state} State.` : "Your voter's card checks out."}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-medium">Not verified yet</p>
                <p className="text-sm text-muted-foreground">Scan your voter&apos;s card or NIN slip to unlock your ballot.</p>
              </div>
            </div>
            <VerifyButton />
          </div>
        )}
      </div>

      <h2 className="mt-14 text-xl font-medium tracking-tight">Details</h2>
      <dl className="mt-2 divide-y">
        <Row label="First name">{user.firstName}</Row>
        <Row label="Last name">{user.lastName}</Row>
        <Row label="Email">{user.email}</Row>
        <Row label="State">{user.state ?? "Set when you verify"}</Row>
      </dl>

      <h2 className="mt-14 text-xl font-medium tracking-tight">Your votes</h2>
      {votes.length ? (
        <ul className="mt-4 grid gap-2">
          {votes.map((v) => (
            <li key={v.electionId}>
              <Link
                href={`/elections/${v.electionId}`}
                className="flex items-center justify-between gap-4 rounded-full border px-6 py-4 transition-colors hover:border-primary/50 hover:bg-accent/50"
              >
                <span className="min-w-0">
                  <span className="block font-medium">{v.title}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {v.name} · {v.party}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-sm text-primary">
                  <Check className="size-4" strokeWidth={3} /> Voted
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted-foreground">
          You haven&apos;t voted yet.{" "}
          <Link href="/vote" className="text-foreground underline underline-offset-4">
            Go to your ballot
          </Link>
        </p>
      )}
    </>
  );
}

export default function ProfilePage() {
  return (
    <section className="container-page max-w-3xl py-14 sm:py-20">
      <Suspense fallback={<div className="h-96 rounded-[2rem] bg-muted/50" />}>
        <Profile />
      </Suspense>
    </section>
  );
}
