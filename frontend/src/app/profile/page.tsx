import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Check, Info } from "@/components/ui/icons";
import { VotedRaceRow } from "@/components/elections/voted-race-row";
import { VerifyButton } from "@/components/vote/verify-button";
import { requireUser } from "@/lib/session";
import { userAvatar } from "@/lib/avatar";
import { votedPick } from "@/services/elections";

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
  const votes = Object.entries(user.votes ?? {}).flatMap(([electionId, candidateId]) => votedPick(electionId, candidateId) ?? []);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data URI. */}
      <img src={userAvatar(user.id)} alt="" width={88} height={88} className="mb-8 size-22 rounded-full ring-1 ring-border" />
      <h1 className="text-5xl font-extralight tracking-[-0.04em] sm:text-6xl">
        {user.firstName} {user.lastName}
      </h1>
      <p className="mt-3 text-muted-foreground">{user.email}</p>

      <h2 className="mt-14 text-xl font-medium tracking-tight">ID verification</h2>
      <div className="mt-4 flex items-center gap-4 rounded-full border bg-card p-2.5 pr-6">
        {user.verified ? (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-5" strokeWidth={3} />
          </span>
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Info className="size-5" />
          </span>
        )}
        <div className="min-w-0">
          <p className="font-medium">{user.verified ? "Verified" : "Not verified yet"}</p>
          <p className="text-sm text-muted-foreground">
            {user.verified ? "Your voter's card checks out." : "Scan your voter's card or NIN slip to unlock your ballot."}
          </p>
        </div>
      </div>
      {!user.verified && (
        <div className="mt-4">
          <VerifyButton />
        </div>
      )}

      <h2 className="mt-14 text-xl font-medium tracking-tight">Details</h2>
      <dl className="mt-2 divide-y">
        <Row label="First name">{user.firstName}</Row>
        <Row label="Last name">{user.lastName}</Row>
        <Row label="Email">{user.email}</Row>
        <Row label="State">{user.state ?? "Not set"}</Row>
      </dl>

      <h2 className="mt-14 text-xl font-medium tracking-tight">Your votes</h2>
      {votes.length ? (
        <ul className="mt-4 grid gap-3">
          {votes.map((v) => (
            <li key={v.electionId}>
              <VotedRaceRow vote={v} />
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
