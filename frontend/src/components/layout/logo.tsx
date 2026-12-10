import Link from "next/link";
import { cn } from "@/lib/utils";

/** The mark: an "N" whose last stroke rises into a tick. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("block size-8 shrink-0 overflow-visible", className)}>
      <circle cx="16" cy="16" r="16" className="fill-primary" />
      <path
        d="M9.5 22V10.5L19 21l4.5-11"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 rounded-full", className)} aria-label="NaijaVotes home">
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-tight">NaijaVotes</span>
    </Link>
  );
}
