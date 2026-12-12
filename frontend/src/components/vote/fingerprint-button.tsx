import Link from "next/link";
import { Fingerprint } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Primary "go vote" call to action: a large fingerprint, like pressing a thumb to the ballot. */
export function FingerprintButton({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Button asChild size="lg" className={cn("group h-14 gap-3 pl-2 pr-7 text-base", className)}>
      <Link href={href}>
        <span className="flex size-10 items-center justify-center rounded-full bg-white/15 transition-colors duration-200 group-hover:bg-white/25">
          <Fingerprint className="size-6 transition-transform duration-200 ease-out group-hover:scale-110" strokeWidth={1.6} />
        </span>
        {children}
      </Link>
    </Button>
  );
}
