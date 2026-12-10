import { Check } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function Step({ n, title, done, active, children }: { n: number; title: string; done?: boolean; active?: boolean; children?: React.ReactNode }) {
  return (
    <li className={cn("relative flex gap-5 pb-10 last:pb-0", !active && !done && "opacity-50")}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full border text-sm font-medium",
          done && "border-primary bg-primary text-primary-foreground",
          active && "border-foreground",
        )}
      >
        {done ? <Check className="size-4" strokeWidth={3} /> : n}
      </span>
      <div className="min-w-0 flex-1 pt-1.5">
        <h2 className="text-xl font-medium tracking-tight">{title}</h2>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </li>
  );
}
