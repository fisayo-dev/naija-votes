import Link from "next/link";
import { Logo } from "@/components/layout/logo";

const columns = [
  {
    title: "Vote",
    links: [
      { label: "Presidential", href: "/elections/presidential-2027" },
      { label: "Governorship", href: "/elections?type=governorship" },
      { label: "Cast your vote", href: "/vote" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign up", href: "/signup" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "INEC", href: "https://inecnigeria.org" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            A simulation of Nigeria&apos;s 2027 general election. Not affiliated with INEC. Votes cast here don&apos;t count
            toward any real result.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-medium">{col.title}</h3>
            <ul className="mt-4 space-y-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-page flex flex-col gap-2 border-t py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <span>© 2026 NaijaVotes</span>
        <span>Built by <Link className="hover:underline text-foreground font-bold" target="__blank" href="https://fisayobadina.vercel.app">Fisayo Obadina</Link></span>
      </div>
    </footer>
  );
}
