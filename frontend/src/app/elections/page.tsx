import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "@/components/ui/icons";
import { ElectionList } from "@/components/elections/election-list";
import { listElections } from "@/services/elections";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "2027 ballots",
  description:
    "Every race on Nigeria's 2027 ballot: the presidential election and 28 governorship elections, with INEC's final list of candidates.",
  alternates: { canonical: "/elections" },
};

const filters = [
  { label: "All", value: undefined },
  { label: "Presidential", value: "presidential" },
  { label: "Governorship", value: "governorship" },
];

async function Results({ searchParams }: { searchParams: PageProps<"/elections">["searchParams"] }) {
  const sp = await searchParams;
  const type = sp.type === "presidential" || sp.type === "governorship" ? sp.type : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : undefined;
  const initial = listElections({ type, q });

  return (
    <>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex gap-1.5" aria-label="Filter races">
          {filters.map((f) => {
            const active = f.value === type;
            const params = new URLSearchParams();
            if (f.value) params.set("type", f.value);
            if (q) params.set("q", q);
            return (
              <Link
                key={f.label}
                href={`/elections${params.size ? `?${params}` : ""}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-colors",
                  active ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f.label}
              </Link>
            );
          })}
        </nav>
        <form action="/elections" className="relative sm:w-72" role="search">
          {type && <input type="hidden" name="type" value={type} />}
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Find a state"
            aria-label="Find a state"
            className="h-11 w-full rounded-full border bg-background pl-11 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
          />
        </form>
      </div>
      <div className="mt-8">
        <ElectionList key={`${type}-${q}`} initial={initial} type={type} q={q} />
      </div>
    </>
  );
}

export default function ElectionsPage(props: PageProps<"/elections">) {
  return (
    <section className="container-page py-14 sm:py-20">
      <h1 className="text-5xl font-extralight tracking-[-0.04em] sm:text-6xl">2027 ballots</h1>
      <Suspense fallback={<div className="mt-10 h-96" />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}
