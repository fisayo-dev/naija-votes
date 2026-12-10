import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/icons";
import { Avatar } from "@/components/elections/avatar";
import type { ElectionSummary } from "@/types/election";

export function ElectionCard({ election }: { election: ElectionSummary }) {
  return (
    <Link
      href={`/elections/${election.id}`}
      className="group flex items-center gap-4 rounded-full border bg-card p-2.5 pr-5 transition-colors duration-150 hover:border-primary/50 hover:bg-accent/50"
    >
      <div className="flex -space-x-3">
        {election.leaders.slice(0, 3).map((l) => (
          <Avatar key={l.id} name={l.candidate.name} src={l.candidate.photo} size={44} className="ring-2 ring-card" />
        ))}
        {election.leaders.length === 0 && <Avatar name={election.state ?? "NG"} src={null} size={44} />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[17px] font-medium tracking-tight">{election.title}</p>
        <p className="text-sm text-muted-foreground">{election.candidateCount} candidates</p>
      </div>
      <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
    </Link>
  );
}
